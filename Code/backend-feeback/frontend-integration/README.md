# FeeBack Backend - Frontend Integration Guide

## Quick Start

### 1. Copy Files to Next.js Project

```bash
# From backend-feeback directory
cp frontend-integration/api.ts    your-frontend/lib/api.ts
cp frontend-integration/types.ts  your-frontend/types/api.ts
cp frontend-integration/hooks.ts  your-frontend/hooks/useApi.ts
cp frontend-integration/useAuth.tsx your-frontend/hooks/useAuth.tsx
```

### 2. Add Environment Variables

Create `.env.local` in your Next.js project:

```env
NEXT_PUBLIC_SUPABASE_URL=https://bwkictycsqmeydgoscjz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2ljdHljc3FtZXlkZ29zY2p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4OTQ4MzIsImV4cCI6MjA4NDQ3MDgzMn0.m9Y7GkG84L87Q5C5MHuiFFWBDepPKyy2ml-9OBgTZTQ
```

### 3. Wrap App with AuthProvider

```tsx
// app/layout.tsx
import { AuthProvider } from '@/hooks/useAuth'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
```

---

## Usage Examples

### Login Page

```tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { signin } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await signin(email, password)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
      {error && <p className="text-red-500">{error}</p>}
      <button type="submit">Login</button>
    </form>
  )
}
```

### Dashboard Page

```tsx
'use client'
import { useDashboard } from '@/hooks/useApi'
import { useAuth, withAuth } from '@/hooks/useAuth'

function DashboardPage() {
  const { user } = useAuth()
  const { data, loading, error } = useDashboard()

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      <h1>Welcome, {user?.full_name}</h1>
      
      {/* Wallet Card */}
      <div className="card">
        <h2>Wallet Balance</h2>
        <p className="text-3xl">${data?.wallet.available.toFixed(2)}</p>
        <p className="text-sm">Pending: ${data?.wallet.pending.toFixed(2)}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <p>Connected Exchanges</p>
          <p className="text-2xl">{data?.stats.connected_exchanges}</p>
        </div>
        <div>
          <p>Monthly Volume</p>
          <p className="text-2xl">${data?.stats.monthly_volume.toLocaleString()}</p>
        </div>
        <div>
          <p>Monthly Trades</p>
          <p className="text-2xl">{data?.stats.monthly_trades}</p>
        </div>
      </div>
    </div>
  )
}

export default withAuth(DashboardPage)
```

### Exchanges Page

```tsx
'use client'
import { useExchanges, useConnections } from '@/hooks/useApi'

export default function ExchangesPage() {
  const { data: exchanges, loading } = useExchanges()
  const { data: connections, connect } = useConnections()

  const isConnected = (exchangeId: string) => 
    connections.some(c => c.exchange_id === exchangeId)

  const handleConnect = async (exchangeId: string) => {
    const apiKey = prompt('Enter API Key')
    const apiSecret = prompt('Enter API Secret')
    if (apiKey && apiSecret) {
      await connect(exchangeId, apiKey, apiSecret)
    }
  }

  return (
    <div className="grid gap-4">
      {exchanges.map(exchange => (
        <div key={exchange.id} className="card flex justify-between items-center">
          <div>
            <h3>{exchange.exchange_name}</h3>
            <p>Spot: {exchange.spot_rebate_pct}% | Futures: {exchange.futures_rebate_pct}%</p>
          </div>
          {isConnected(exchange.id) ? (
            <span className="text-green-500">✓ Connected</span>
          ) : (
            <button onClick={() => handleConnect(exchange.id)}>Connect</button>
          )}
        </div>
      ))}
    </div>
  )
}
```

### Withdrawal Page

```tsx
'use client'
import { useState } from 'react'
import { useWallet, useWithdrawals } from '@/hooks/useApi'
import { generateOtp } from '@/lib/api'

export default function WithdrawalPage() {
  const { data: wallet } = useWallet()
  const { data: withdrawals, request } = useWithdrawals()
  const [amount, setAmount] = useState('')
  const [address, setAddress] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'form' | 'otp'>('form')

  const handleRequestOtp = async () => {
    await generateOtp('withdrawal')
    setStep('otp')
    alert('OTP sent to your email!')
  }

  const handleSubmit = async () => {
    await request(parseFloat(amount), address, otp)
    alert('Withdrawal requested!')
    setStep('form')
    setAmount('')
    setAddress('')
    setOtp('')
  }

  return (
    <div>
      <h1>Withdraw Funds</h1>
      <p>Available: ${wallet?.available.toFixed(2)}</p>

      {step === 'form' ? (
        <div>
          <input placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} />
          <input placeholder="Wallet Address" value={address} onChange={e => setAddress(e.target.value)} />
          <button onClick={handleRequestOtp}>Continue</button>
        </div>
      ) : (
        <div>
          <input placeholder="Enter OTP from email" value={otp} onChange={e => setOtp(e.target.value)} />
          <button onClick={handleSubmit}>Confirm Withdrawal</button>
        </div>
      )}

      <h2>Withdrawal History</h2>
      {withdrawals.map(w => (
        <div key={w.id}>
          ${w.amount} - {w.status} - {new Date(w.requested_at).toLocaleDateString()}
        </div>
      ))}
    </div>
  )
}
```

---

## Available Hooks

| Hook | Returns | Description |
|------|---------|-------------|
| `useAuth()` | `{ user, isLoading, isAuthenticated, signup, signin, signout }` | Authentication state |
| `useDashboard()` | `{ data, loading, error, refresh }` | Complete dashboard overview |
| `useWallet()` | `{ data, loading, error, refresh }` | Wallet balance |
| `useProfile()` | `{ data, loading, error, refresh, update }` | User profile with update |
| `useExchanges()` | `{ data, loading, error, refresh }` | List of exchanges |
| `useConnections()` | `{ data, loading, error, refresh, connect }` | User's connected exchanges |
| `useTrades()` | `{ data, loading, error, hasMore, loadMore, refresh }` | Trade history (paginated) |
| `useWithdrawals()` | `{ data, loading, error, hasMore, loadMore, refresh, request }` | Withdrawals (paginated) |

---

## API Endpoints Reference

### Public (No Auth)
- `GET /get-exchanges` - List all exchanges

### Auth Required (Bearer Token)
- `GET /get-profile` - User profile
- `POST /update-profile` - Update profile
- `GET /get-wallet` - Wallet balance
- `GET /get-dashboard` - Complete dashboard
- `GET /get-connections` - Connected exchanges
- `POST /connect-exchange` - Link exchange
- `GET /get-trades` - Trade history
- `GET /get-withdrawals` - Withdrawal history
- `POST /request-withdrawal` - Request withdrawal
- `POST /generate-otp` - Generate OTP
- `POST /verify-otp` - Verify OTP
