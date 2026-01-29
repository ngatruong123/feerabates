import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ============================================
// Trade Provider Interface (Pluggable Design)
// ============================================

interface Trade {
    user_id: string
    exchange_slug: string
    trade_type: 'spot' | 'futures'
    symbol: string
    side: 'buy' | 'sell'
    quantity: number
    price: number
    fee_paid: number
    fee_currency: string
    executed_at: string
    external_trade_id: string
}

interface TradeProvider {
    fetchTrades(userId: string, exchangeSlug: string, exchangeUid: string): Promise<Trade[]>
}

// ============================================
// Mock Trade Provider (For Demo/Testing)
// Replace with real provider when partner API is available
// ============================================

class MockTradeProvider implements TradeProvider {
    private tradingPairs = [
        { symbol: 'BTC/USDT', minPrice: 40000, maxPrice: 45000 },
        { symbol: 'ETH/USDT', minPrice: 2500, maxPrice: 3000 },
        { symbol: 'SOL/USDT', minPrice: 80, maxPrice: 120 },
        { symbol: 'XRP/USDT', minPrice: 0.5, maxPrice: 0.8 },
        { symbol: 'BNB/USDT', minPrice: 300, maxPrice: 400 },
        { symbol: 'DOGE/USDT', minPrice: 0.05, maxPrice: 0.15 },
    ]

    async fetchTrades(userId: string, exchangeSlug: string, _exchangeUid: string): Promise<Trade[]> {
        // Generate 1-3 random trades
        const numTrades = Math.floor(Math.random() * 3) + 1
        const trades: Trade[] = []

        for (let i = 0; i < numTrades; i++) {
            const pair = this.tradingPairs[Math.floor(Math.random() * this.tradingPairs.length)]
            const tradeType = Math.random() > 0.3 ? 'futures' : 'spot'
            const side = Math.random() > 0.5 ? 'buy' : 'sell'
            const price = pair.minPrice + Math.random() * (pair.maxPrice - pair.minPrice)
            const quantity = Math.random() * 2 + 0.01 // 0.01 to 2.01
            const feeRate = tradeType === 'futures' ? 0.0004 : 0.001 // 0.04% futures, 0.1% spot
            const feePaid = price * quantity * feeRate

            trades.push({
                user_id: userId,
                exchange_slug: exchangeSlug,
                trade_type: tradeType,
                symbol: pair.symbol,
                side,
                quantity: Math.round(quantity * 100000) / 100000,
                price: Math.round(price * 100) / 100,
                fee_paid: Math.round(feePaid * 100) / 100,
                fee_currency: 'USDT',
                executed_at: new Date(Date.now() - Math.random() * 3600000).toISOString(), // Random within last hour
                external_trade_id: `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            })
        }

        return trades
    }
}

// ============================================
// Future: Real Trade Provider (Example)
// ============================================
// class BinancePartnerProvider implements TradeProvider {
//     constructor(private apiKey: string, private apiSecret: string) {}
//     
//     async fetchTrades(userId: string, exchangeSlug: string, exchangeUid: string): Promise<Trade[]> {
//         // Call Binance Partner API
//         const response = await fetch(`https://api.binance.com/partner/trades?uid=${exchangeUid}`, {
//             headers: { 'X-API-KEY': this.apiKey }
//         })
//         const data = await response.json()
//         return data.trades.map(t => ({
//             user_id: userId,
//             exchange_slug: exchangeSlug,
//             ...t
//         }))
//     }
// }

// ============================================
// Main Handler
// ============================================

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    if (req.method !== 'POST') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        })

        // Optional: specific user_id to sync, or sync all connected users
        const { user_id } = await req.json().catch(() => ({}))

        // Get all active connections
        let query = supabase
            .from('exchange_connections')
            .select('user_id, exchange_slug, exchange_uid')
            .eq('status', 'pending')
            .or('status.eq.active')

        if (user_id) {
            query = query.eq('user_id', user_id)
        }

        const { data: connections, error: connError } = await query

        if (connError) {
            throw new Error(`Failed to fetch connections: ${connError.message}`)
        }

        if (!connections || connections.length === 0) {
            return new Response(
                JSON.stringify({ success: true, message: 'No connections to sync', trades_created: 0 }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Use Mock Provider (swap with real provider when available)
        const provider = new MockTradeProvider()

        let totalTradesCreated = 0
        const errors: string[] = []

        for (const conn of connections) {
            try {
                // Fetch trades from provider
                const trades = await provider.fetchTrades(
                    conn.user_id,
                    conn.exchange_slug,
                    conn.exchange_uid || ''
                )

                if (trades.length > 0) {
                    // Insert trades (trigger will auto-calculate rebates)
                    const { error: insertError } = await supabase
                        .from('trades')
                        .insert(trades)

                    if (insertError) {
                        errors.push(`User ${conn.user_id}: ${insertError.message}`)
                    } else {
                        totalTradesCreated += trades.length

                        // Update connection status to active
                        await supabase
                            .from('exchange_connections')
                            .update({ status: 'active', last_sync_at: new Date().toISOString() })
                            .eq('user_id', conn.user_id)
                            .eq('exchange_slug', conn.exchange_slug)
                    }
                }
            } catch (err) {
                errors.push(`User ${conn.user_id}: ${err instanceof Error ? err.message : 'Unknown error'}`)
            }
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Synced trades for ${connections.length} connections`,
                trades_created: totalTradesCreated,
                connections_synced: connections.length,
                errors: errors.length > 0 ? errors : undefined
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        return new Response(
            JSON.stringify({ error: message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
