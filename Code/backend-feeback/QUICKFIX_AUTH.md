# 🔑 Getting the Correct Supabase Keys

## ❌ Wrong Key (bạn đang dùng):
```
sb_publishable_IRN8EwHMgP9dwzjOytB6fw_DzQ6Ercy
```
→ Đây là **Publishable Key**, KHÔNG phải anon key!

## ✅ Correct Key Format:

Anon key phải bắt đầu bằng `eyJhbGc...` và RẤT DÀI (~300 ký tự)

**Example format:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2ljdHljc3FtZXlkZ29zY2p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzY4MTYwMDAsImV4cCI6MjA1MjM5MjAwMH0.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## 📍 Cách lấy ĐÚNG key:

### Bước 1: Mở Supabase Dashboard
```
https://app.supabase.com/project/bwkictycsqmeydgoscjz
```

### Bước 2: Vào Settings → API
1. Click **Settings** (icon bánh răng, góc dưới bên trái)
2. Click **API** (trong menu Settings)

### Bước 3: Copy đúng key
Tìm section **Project API keys**

**BẠN SẼ THẤY 2 KEYS:**

#### ❌ KHÔNG PHẢI CÁI NÀY:
```
service_role key (secret)
```
→ ĐỂ DÕ! Đừng dùng service_role trong test script!

#### ✅ ĐÚNG LÀ CÁI NÀY:
```
anon public
```
→ Key này DÀI, bắt đầu bằng `eyJhbGc...`

### Bước 4: Click "Copy" button bên cạnh "anon public"

### Bước 5: Paste vào script
```bash
nano test-apis.sh

# Tìm dòng:
ANON_KEY="sb_publishable_..."

# Thay bằng:
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3M..."  # Key DÀI này
```

---

## 🖼️ Visual Guide

Khi bạn vào **Settings → API**, bạn sẽ thấy:

```
┌─────────────────────────────────────┐
│ Project API keys                     │
├─────────────────────────────────────┤
│                                      │
│ Project URL                          │
│ https://bwkictycsqmeydgoscjz...     │
│                                      │
│ anon public            [Copy] ← LẤY CÁI NÀY!
│ eyJhbGciOiJIUzI1NiIsInR5c...        │
│                                      │
│ service_role secret    [Copy]        │
│ eyJhbGciOiJIUzI1NiIsInR5c...        │
│                                      │
└─────────────────────────────────────┘
```

**Copy cái "anon public"!**

---

## 🚀 After fixing:

```bash
./test-apis.sh
```

Should work! ✅

---

## ⚠️ Important Notes:

1. **anon key** = SAFE to use in frontend/scripts
2. **service_role key** = DANGEROUS, only use in backend
3. **publishable key** (`sb_publishable_...`) = Wrong format for Supabase API calls

Key bạn cần phải:
- ✅ Bắt đầu bằng `eyJhbGc`
- ✅ Rất dài (~300 chars)
- ✅ Có label "anon public" trong Dashboard
