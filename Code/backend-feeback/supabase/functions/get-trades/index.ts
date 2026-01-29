import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const authHeader = req.headers.get('Authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return new Response(
                JSON.stringify({ error: 'Missing or invalid authorization header' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        const token = authHeader.replace('Bearer ', '')
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''

        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } },
            auth: { autoRefreshToken: false, persistSession: false }
        })

        const { data: { user }, error: userError } = await supabase.auth.getUser(token)

        if (userError || !user) {
            return new Response(
                JSON.stringify({ error: 'Invalid or expired token' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Parse query params
        const url = new URL(req.url)
        const limit = parseInt(url.searchParams.get('limit') || '20')
        const offset = parseInt(url.searchParams.get('offset') || '0')
        const exchangeId = url.searchParams.get('exchange_id')

        // Get trades - simple query without joins
        let query = supabase
            .from('trades')
            .select('*', { count: 'exact' })
            .eq('user_id', user.id)
            .order('executed_at', { ascending: false })
            .range(offset, offset + limit - 1)

        if (exchangeId) {
            query = query.eq('exchange_id', exchangeId)
        }

        const { data: trades, error: tradeError, count } = await query

        if (tradeError) {
            return new Response(
                JSON.stringify({ error: tradeError.message }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Enrich with exchange data if trades exist
        let enrichedTrades = trades || []
        if (trades && trades.length > 0) {
            const exchangeIds = [...new Set(trades.map(t => t.exchange_id).filter(Boolean))]
            if (exchangeIds.length > 0) {
                const { data: exchanges } = await supabase
                    .from('exchange_configs')
                    .select('id, exchange_name, logo_url')
                    .in('id', exchangeIds)

                const exchangeMap = new Map(exchanges?.map(e => [e.id, e]) || [])
                enrichedTrades = trades.map(trade => ({
                    ...trade,
                    exchange: exchangeMap.get(trade.exchange_id) || null
                }))
            }
        }

        // Get rebates separately
        if (enrichedTrades.length > 0) {
            const tradeIds = enrichedTrades.map(t => t.id)
            const { data: rebates } = await supabase
                .from('rebates')
                .select('trade_id, rebate_amount, rebate_status, settled_at')
                .in('trade_id', tradeIds)

            const rebateMap = new Map(rebates?.map(r => [r.trade_id, r]) || [])
            enrichedTrades = enrichedTrades.map(trade => ({
                ...trade,
                rebate: rebateMap.get(trade.id) || null
            }))
        }

        return new Response(
            JSON.stringify({
                success: true,
                trades: enrichedTrades,
                pagination: {
                    total: count,
                    limit,
                    offset,
                    has_more: (offset + limit) < (count || 0)
                }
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
