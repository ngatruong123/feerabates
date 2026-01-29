#!/bin/bash

# FeeBack Backend - API Test Script
# Run this to test all deployed Edge Functions

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🧪 FeeBack Backend API Tests"
echo "================================"
echo ""

# Configuration - REPLACE THESE!
PROJECT_REF="bwkictycsqmeydgoscjz"  # e.g., "abcdefghijk"
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2ljdHljc3FtZXlkZ29zY2p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4OTQ4MzIsImV4cCI6MjA4NDQ3MDgzMn0.m9Y7GkG84L87Q5C5MHuiFFWBDepPKyy2ml-9OBgTZTQ"
BASE_URL="https://${PROJECT_REF}.supabase.co/functions/v1"

# Test email (will be unique each run)
TIMESTAMP=$(date +%s)
TEST_EMAIL="test-${TIMESTAMP}@example.com"

echo "📝 Config:"
echo "  Base URL: $BASE_URL"
echo "  Test Email: $TEST_EMAIL"
echo ""

# Test 1: Signup Step 1
echo "1️⃣ Testing Signup Step 1..."
STEP1_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth-signup-step1" \
  -H "Content-Type: application/json" \
  -H "apikey: ${ANON_KEY}" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -d "{
    \"first_name\": \"Test\",
    \"last_name\": \"User\",
    \"email\": \"${TEST_EMAIL}\",
    \"telegram_username\": \"testuser\"
  }")

if echo "$STEP1_RESPONSE" | grep -q "success.*true"; then
  echo -e "${GREEN}✅ PASS${NC} - Signup step 1 successful"
  echo "$STEP1_RESPONSE" | jq '.'
else
  echo -e "${RED}❌ FAIL${NC} - Signup step 1 failed"
  echo "$STEP1_RESPONSE"
  exit 1
fi
echo ""

# Test 2: Signup Step 2
echo "2️⃣ Testing Signup Step 2..."
STEP2_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth-signup-step2" \
  -H "Content-Type: application/json" \
  -H "apikey: ${ANON_KEY}" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -d "{
    \"session_id\": \"test-session\",
    \"first_name\": \"Test\",
    \"last_name\": \"User\",
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"TestPass123!\",
    \"password_confirmation\": \"TestPass123!\"
  }")

if echo "$STEP2_RESPONSE" | grep -q "access_token"; then
  echo -e "${GREEN}✅ PASS${NC} - User created successfully"
  
  # Extract tokens using grep and sed (works without jq)
  ACCESS_TOKEN=$(echo "$STEP2_RESPONSE" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
  USER_ID=$(echo "$STEP2_RESPONSE" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
  
  echo "  User ID: $USER_ID"
  echo "  Token: ${ACCESS_TOKEN:0:20}..."
else
  echo -e "${RED}❌ FAIL${NC} - User creation failed"
  echo "$STEP2_RESPONSE"
  exit 1
fi
echo ""

# Test 3: Login
echo "3️⃣ Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth-signin" \
  -H "Content-Type: application/json" \
  -H "apikey: ${ANON_KEY}" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -d "{
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"TestPass123!\",
    \"remember_me\": true
  }")

if echo "$LOGIN_RESPONSE" | grep -q "access_token"; then
  EXPIRES_IN=$(echo "$LOGIN_RESPONSE" | jq -r '.expires_in')
  
  if [ "$EXPIRES_IN" == "604800" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Login successful (remember_me working: 7 days)"
  else
    echo -e "${YELLOW}⚠️  PARTIAL${NC} - Login worked but expires_in: $EXPIRES_IN (expected 604800)"
  fi
else
  echo -e "${RED}❌ FAIL${NC} - Login failed"
  echo "$LOGIN_RESPONSE"
  exit 1
fi
echo ""

# Test 4: Generate OTP
echo "4️⃣ Testing OTP Generation..."
OTP_RESPONSE=$(curl -s -X POST "${BASE_URL}/generate-otp" \
  -H "Content-Type: application/json" \
  -H "apikey: ${ANON_KEY}" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d "{
    \"user_id\": \"${USER_ID}\",
    \"purpose\": \"withdrawal\"
  }")

if echo "$OTP_RESPONSE" | grep -q "success.*true"; then
  echo -e "${GREEN}✅ PASS${NC} - OTP generated"
  
  # Extract OTP (only in dev mode)
  OTP_CODE=$(echo "$OTP_RESPONSE" | jq -r '.otp_code // "not-shown"')
  
  if [ "$OTP_CODE" != "not-shown" ] && [ "$OTP_CODE" != "null" ]; then
    echo "  OTP Code: $OTP_CODE (development mode)"
  else
    echo "  OTP sent to email (production mode)"
  fi
else
  echo -e "${RED}❌ FAIL${NC} - OTP generation failed"
  echo "$OTP_RESPONSE"
  exit 1
fi
echo ""

# Test 5: Verify OTP (if we have the code)
if [ "$OTP_CODE" != "not-shown" ] && [ "$OTP_CODE" != "null" ]; then
  echo "5️⃣ Testing OTP Verification..."
  VERIFY_RESPONSE=$(curl -s -X POST "${BASE_URL}/verify-otp" \
    -H "Content-Type: application/json" \
    -H "apikey: ${ANON_KEY}" \
    -H "Authorization: Bearer $ACCESS_TOKEN" \
    -d "{
      \"user_id\": \"${USER_ID}\",
      \"otp_code\": \"${OTP_CODE}\",
      \"purpose\": \"withdrawal\"
    }")
  
  if echo "$VERIFY_RESPONSE" | grep -q "verified.*true"; then
    echo -e "${GREEN}✅ PASS${NC} - OTP verified successfully"
  else
    echo -e "${RED}❌ FAIL${NC} - OTP verification failed"
    echo "$VERIFY_RESPONSE"
  fi
  echo ""
fi

# Test 6: Error Handling - Duplicate Email
echo "6️⃣ Testing Error Handling (Duplicate Email)..."
DUP_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth-signup-step1" \
  -H "Content-Type: application/json" \
  -H "apikey: ${ANON_KEY}" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -d "{
    \"first_name\": \"Duplicate\",
    \"last_name\": \"User\",
    \"email\": \"${TEST_EMAIL}\"
  }")

if echo "$DUP_RESPONSE" | grep -q "already registered"; then
  echo -e "${GREEN}✅ PASS${NC} - Duplicate email prevention working"
else
  echo -e "${YELLOW}⚠️  UNEXPECTED${NC} - Expected 'already registered' error"
  echo "$DUP_RESPONSE"
fi
echo ""

# Test 7: Error Handling - Wrong Password
echo "7️⃣ Testing Error Handling (Wrong Password)..."
WRONG_PASS_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth-signin" \
  -H "Content-Type: application/json" \
  -H "apikey: ${ANON_KEY}" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -d "{
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"WrongPassword123\"
  }")

if echo "$WRONG_PASS_RESPONSE" | grep -q -i "invalid"; then
  echo -e "${GREEN}✅ PASS${NC} - Wrong password handling working"
else
  echo -e "${YELLOW}⚠️  UNEXPECTED${NC} - Expected 'invalid' error"
  echo "$WRONG_PASS_RESPONSE"
fi
echo ""

# Summary
echo "================================"
echo "🎉 Test Summary"
echo "================================"
echo -e "${GREEN}✅ All critical tests passed!${NC}"
echo ""
echo "Created test user:"
echo "  Email: $TEST_EMAIL"
echo "  Password: TestPass123!"
echo "  User ID: $USER_ID"
echo ""
echo "💡 Next steps:"
echo "  1. Check database in Supabase SQL Editor"
echo "  2. Run: SELECT * FROM profiles WHERE email = '$TEST_EMAIL';"
echo "  3. Test trade insertion and rebate calculation"
echo ""
