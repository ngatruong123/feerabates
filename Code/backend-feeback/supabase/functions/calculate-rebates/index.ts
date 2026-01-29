import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ============================================
// Rebate Rate Configuration per Exchange
// ============================================

interface RebateConfig {
    spotRate: number      // Rebate % for spot trades
    futuresRate: number   // Rebate % for futures trades
}

const REBATE_RATES: Record<string, RebateConfig> = {
    binance: { spotRate: 0.20, futuresRate: 0.30 },
    okx: { spotRate: 0.25, futuresRate: 0.35 },
    bybit: { spotRate: 0.30, futuresRate: 0.40 },
    bitget: { spotRate: 0.35, futuresRate: 0.50 },
    mexc: { spotRate: 0.40, futuresRate: 0.50 },
    kucoin: { spotRate: 0.20, futuresRate: 0.30 },
    bingx: { spotRate: 0.35, futuresRate: 0.45 },
}

const DEFAULT_RATES: RebateConfig = { spotRate: 0.25, futuresRate: 0.35 }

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

        // Optional: process only specific user_id
        const { user_id } = await req.json().catch(() => ({}))

        // Get all trades that haven't been processed yet
        let query = supabase
            .from('trades')
            .select('*')
            .is('rebate_calculated', null)
            .or('rebate_calculated.eq.false')

        if (user_id) {
            query = query.eq('user_id', user_id)
        }

        const { data: trades, error: tradeError } = await query.limit(1000)

        if (tradeError) {
            throw new Error(`Failed to fetch trades: ${tradeError.message}`)
        }

        if (!trades || trades.length === 0) {
            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'No new trades to process',
                    rebates_created: 0
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        let rebatesCreated = 0
        let totalRebateAmount = 0
        const errors: string[] = []

        // Group trades by user for batch processing
        const tradesByUser = trades.reduce((acc, trade) => {
            if (!acc[trade.user_id]) {
                acc[trade.user_id] = []
            }
            acc[trade.user_id].push(trade)
            return acc
        }, {} as Record<string, typeof trades>)

        for (const [userId, userTrades] of Object.entries(tradesByUser)) {
            try {
                const rebates = []

                for (const trade of userTrades) {
                    // Get rebate rates for exchange
                    const rates = REBATE_RATES[trade.exchange_slug.toLowerCase()] || DEFAULT_RATES
                    const rebateRate = trade.trade_type === 'futures' ? rates.futuresRate : rates.spotRate

                    // Calculate rebate amount
                    const rebateAmount = trade.fee_paid * rebateRate

                    rebates.push({
                        user_id: userId,
                        trade_id: trade.id,
                        exchange_slug: trade.exchange_slug,
                        trade_type: trade.trade_type,
                        volume_usd: trade.price * trade.quantity,
                        fee_paid: trade.fee_paid,
                        rebate_rate: rebateRate,
                        rebate_amount: Math.round(rebateAmount * 100) / 100,
                        status: 'pending',
                        trade_date: trade.executed_at,
                        created_at: new Date().toISOString()
                    })

                    totalRebateAmount += rebateAmount
                }

                // Insert rebates
                const { error: insertError } = await supabase
                    .from('rebates')
                    .insert(rebates)

                if (insertError) {
                    errors.push(`User ${userId}: ${insertError.message}`)
                    continue
                }

                rebatesCreated += rebates.length

                // Mark trades as processed
                const tradeIds = userTrades.map(t => t.id)
                await supabase
                    .from('trades')
                    .update({ rebate_calculated: true })
                    .in('id', tradeIds)

                // Update user's pending wallet balance
                const totalUserRebate = rebates.reduce((sum, r) => sum + r.rebate_amount, 0)

                // First get current wallet
                const { data: wallet } = await supabase
                    .from('wallets')
                    .select('pending')
                    .eq('user_id', userId)
                    .single()

                if (wallet) {
                    await supabase
                        .from('wallets')
                        .update({
                            pending: (wallet.pending || 0) + totalUserRebate,
                            updated_at: new Date().toISOString()
                        })
                        .eq('user_id', userId)
                } else {
                    // Create wallet if doesn't exist
                    await supabase
                        .from('wallets')
                        .insert({
                            user_id: userId,
                            available: 0,
                            pending: totalUserRebate,
                            total_earned: totalUserRebate
                        })
                }

            } catch (err) {
                errors.push(`User ${userId}: ${err instanceof Error ? err.message : 'Unknown error'}`)
            }
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Calculated rebates for ${Object.keys(tradesByUser).length} users`,
                trades_processed: trades.length,
                rebates_created: rebatesCreated,
                total_rebate_amount: Math.round(totalRebateAmount * 100) / 100,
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
