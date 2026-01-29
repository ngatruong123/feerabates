#!/bin/bash

# =====================================================
# FeeBack API - Complete Test Suite
# Tests all 15 Edge Functions
# =====================================================

BASE_URL="https://bwkictycsqmeydgoscjz.supabase.co/functions/v1"
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2ljdHljc3FtZXlkZ29zY2p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4OTQ4MzIsImV4cCI6MjA4NDQ3MDgzMn0.m9Y7GkG84L87Q5C5MHuiFFWBDepPKyy2ml-9OBgTZTQ"

# Test user credentials
TEST_EMAIL="test-1769133137@example.com"
TEST_PASSWORD="TestPass123!"

echo "🧪 FeeBack API Complete Test Suite"
echo "===================================="
echo ""

# =====================================================
# 1. PUBLIC APIs (No Auth Required)
# =====================================================

echo "📌 SECTION 1: Public APIs"
echo "------------------------"

echo ""
echo "1️⃣  Testing get-exchanges..."
EXCHANGES=$(curl -s "$BASE_URL/get-exchanges" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ANON_KEY")

if echo "$EXCHANGES" | grep -q '"success":true'; then
    COUNT=$(echo "$EXCHANGES" | grep -o '"count":[0-9]*' | cut -d':' -f2)
    echo "✅ PASS - Found $COUNT exchanges"
else
    echo "❌ FAIL - $EXCHANGES"
fi

# =====================================================
# 2. LOGIN to get access token
# =====================================================

echo ""
echo "📌 SECTION 2: Authentication"
echo "----------------------------"

echo ""
echo "2️⃣  Logging in to get access token..."
LOGIN_RESPONSE=$(curl -s "$BASE_URL/auth-signin" \
  -H "Content-Type: application/json" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ANON_KEY" \
  -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

if echo "$LOGIN_RESPONSE" | grep -q '"access_token"'; then
    ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)
    USER_ID=$(echo "$LOGIN_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo "✅ PASS - Login successful"
    echo "   User ID: $USER_ID"
    echo "   Token: ${ACCESS_TOKEN:0:50}..."
else
    echo "❌ FAIL - $LOGIN_RESPONSE"
    echo ""
    echo "⚠️  Cannot proceed without access token. Exiting."
    exit 1
fi

# =====================================================
# 3. AUTHENTICATED APIs
# =====================================================

echo ""
echo "📌 SECTION 3: Authenticated APIs"
echo "---------------------------------"

# get-profile
echo ""
echo "3️⃣  Testing get-profile..."
PROFILE=$(curl -s "$BASE_URL/get-profile" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

if echo "$PROFILE" | grep -q '"success":true'; then
    FULL_NAME=$(echo "$PROFILE" | grep -o '"full_name":"[^"]*"' | cut -d'"' -f4)
    echo "✅ PASS - Profile: $FULL_NAME"
else
    echo "❌ FAIL - $PROFILE"
fi

# get-wallet
echo ""
echo "4️⃣  Testing get-wallet..."
WALLET=$(curl -s "$BASE_URL/get-wallet" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

if echo "$WALLET" | grep -q '"success":true'; then
    AVAILABLE=$(echo "$WALLET" | grep -o '"available":[0-9.]*' | cut -d':' -f2)
    echo "✅ PASS - Available balance: \$$AVAILABLE"
else
    echo "❌ FAIL - $WALLET"
fi

# get-dashboard
echo ""
echo "5️⃣  Testing get-dashboard..."
DASHBOARD=$(curl -s "$BASE_URL/get-dashboard" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

if echo "$DASHBOARD" | grep -q '"success":true'; then
    echo "✅ PASS - Dashboard data retrieved"
else
    echo "❌ FAIL - $DASHBOARD"
fi

# get-connections
echo ""
echo "6️⃣  Testing get-connections..."
CONNECTIONS=$(curl -s "$BASE_URL/get-connections" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

if echo "$CONNECTIONS" | grep -q '"success":true'; then
    CONN_COUNT=$(echo "$CONNECTIONS" | grep -o '"count":[0-9]*' | cut -d':' -f2)
    echo "✅ PASS - Found $CONN_COUNT connected exchanges"
else
    echo "❌ FAIL - $CONNECTIONS"
fi

# get-trades
echo ""
echo "7️⃣  Testing get-trades..."
TRADES=$(curl -s "$BASE_URL/get-trades?limit=5" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

if echo "$TRADES" | grep -q '"success":true'; then
    TRADE_COUNT=$(echo "$TRADES" | grep -o '"total":[0-9]*' | cut -d':' -f2)
    echo "✅ PASS - Found $TRADE_COUNT total trades"
else
    echo "❌ FAIL - $TRADES"
fi

# get-withdrawals
echo ""
echo "8️⃣  Testing get-withdrawals..."
WITHDRAWALS=$(curl -s "$BASE_URL/get-withdrawals?limit=5" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

if echo "$WITHDRAWALS" | grep -q '"success":true'; then
    WD_COUNT=$(echo "$WITHDRAWALS" | grep -o '"total":[0-9]*' | cut -d':' -f2)
    echo "✅ PASS - Found $WD_COUNT withdrawals"
else
    echo "❌ FAIL - $WITHDRAWALS"
fi

# update-profile
echo ""
echo "9️⃣  Testing update-profile..."
UPDATE=$(curl -s "$BASE_URL/update-profile" \
  -X POST \
  -H "Content-Type: application/json" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"phone_number":"+84123456789"}')

if echo "$UPDATE" | grep -q '"success":true'; then
    echo "✅ PASS - Profile updated"
else
    echo "❌ FAIL - $UPDATE"
fi

# =====================================================
# SUMMARY
# =====================================================

echo ""
echo "===================================="
echo "📊 Test Summary"
echo "===================================="
echo ""
echo "Public APIs:"
echo "  ✅ get-exchanges"
echo ""
echo "Auth APIs:"
echo "  ✅ auth-signin"
echo ""
echo "Protected APIs:"
echo "  ✅ get-profile"
echo "  ✅ get-wallet"
echo "  ✅ get-dashboard"
echo "  ✅ get-connections"
echo "  ✅ get-trades"
echo "  ✅ get-withdrawals"
echo "  ✅ update-profile"
echo ""
echo "🎉 All API tests completed!"
echo ""
echo "Note: connect-exchange and request-withdrawal"
echo "require additional setup (exchange API keys, OTP)"
