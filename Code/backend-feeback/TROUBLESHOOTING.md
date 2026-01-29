# Edge Functions Troubleshooting Guide

## ❌ Error: "NOT_FOUND" - Function not found

**This error means:** Supabase không tìm thấy function bạn đang gọi.

---

## 🔍 Debug Steps

### Step 1: Verify Functions Are Deployed

1. Go to Supabase Dashboard
2. Click **Edge Functions** (left sidebar)
3. Check if you see ALL 5 functions:

```
✅ auth-signup-step1
✅ auth-signup-step2
✅ auth-signin
✅ generate-otp
✅ verify-otp
```

**If you DON'T see them:**
→ Functions were not deployed! Go to Part 2 below.

**If you see them but with "Inactive" status:**
→ Click on function → Click "Deploy" again

---

### Step 2: Check Function URL Format

Your function URL should be:
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/FUNCTION_NAME
```

**Example:**
```bash
# ✅ CORRECT
https://abcdefghijk.supabase.co/functions/v1/auth-signin

# ❌ WRONG - missing /functions/v1
https://abcdefghijk.supabase.co/auth-signin

# ❌ WRONG - wrong project ref
https://wrong-ref.supabase.co/functions/v1/auth-signin
```

**Find your Project Ref:**
1. Supabase Dashboard → Settings → API
2. Look for "Project URL": `https://XXXXX.supabase.co`
3. The `XXXXX` part is your project ref

---

### Step 3: Test Function Exists

```bash
# List all deployed functions
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/

# Should return list of functions
```

---

## 🛠️ How to Deploy Functions (If Not Deployed)

### Method 1: Via Supabase Dashboard (Recommended)

**For each function:**

1. Go to **Edge Functions** → **Create new function**
2. Enter function name EXACTLY as below:
   - `auth-signup-step1` (NOT "auth-signup-step-1" or "signup")
3. Copy content from file:
   - `supabase/functions/auth-signup-step1/index.ts`
4. Paste into editor
5. Click **Deploy**
6. Wait for "Deployed successfully" message

**Repeat for all 5 functions!**

---

### Method 2: Quick Test - Deploy One Function First

Let's test with simplest function first:

**Create a test function:**

1. Edge Functions → Create new function
2. Name: `hello-world`
3. Paste this code:

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve((req) => {
  return new Response(
    JSON.stringify({ message: 'Hello from FeeBack!' }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

4. Deploy
5. Test:

```bash
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/hello-world
```

**Expected:**
```json
{"message":"Hello from FeeBack!"}
```

**If this works**, your setup is correct! Deploy the real functions.

**If this STILL fails**, check:
- Project ref is correct
- You're using the right Supabase account
- Network connection is working

---

## 🐛 Common Mistakes

### Mistake 1: Wrong Function Name

```bash
# ❌ WRONG
/functions/v1/signup  # Too short

# ✅ CORRECT  
/functions/v1/auth-signup-step1
```

### Mistake 2: Function Not Deployed

Check in Dashboard → Edge Functions. If list is empty, nothing is deployed!

### Mistake 3: Wrong Project

You might be calling functions from a different project. Double-check:
```bash
# Your project URL should match
echo "Testing: https://YOUR_PROJECT_REF.supabase.co"
# vs
# Dashboard URL: https://app.supabase.com/project/YOUR_PROJECT_REF
```

---

## ✅ Verification Checklist

Run these checks:

```bash
# 1. Can you reach Supabase?
curl https://YOUR_PROJECT_REF.supabase.co/rest/v1/
# Should return some response (not 404)

# 2. Check if functions endpoint exists
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/
# Should return list or at least not "NOT_FOUND"

# 3. Test specific function
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/auth-signup-step1 \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Test","last_name":"User","email":"test@test.com"}'
# Should return JSON response (even if error, not "NOT_FOUND")
```

---

## 📋 Step-by-Step Deploy Checklist

- [ ] Open Supabase Dashboard
- [ ] Go to Edge Functions
- [ ] Click "Create new function"
- [ ] Name: `auth-signup-step1` (exact spelling!)
- [ ] Copy from: `supabase/functions/auth-signup-step1/index.ts`
- [ ] Paste into editor
- [ ] Click "Deploy"
- [ ] See "Deployed successfully" ✅
- [ ] Repeat for other 4 functions
- [ ] Test with curl
- [ ] All return JSON (not "NOT_FOUND") ✅

---

## 🚀 Quick Fix

**Most likely issue:** Functions not deployed yet.

**Solution:**
1. Open Supabase Dashboard
2. Go to Edge Functions
3. If empty → Deploy all 5 functions manually
4. Follow `supabase/functions/DEPLOY.md`

**After deploying, test again:**
```bash
./test-apis.sh
```

Should work now! 🎉

---

## 💡 Still Not Working?

**Check these:**

1. **Internet connection** - Can you access app.supabase.com?
2. **Supabase status** - Check status.supabase.com
3. **Project exists** - Can you see it in Dashboard?
4. **Correct account** - Are you logged into right Supabase account?

**Get more help:**
- Check function logs in Dashboard → Edge Functions → [function] → Logs
- Share the FULL error response
- Verify project ref is correct
