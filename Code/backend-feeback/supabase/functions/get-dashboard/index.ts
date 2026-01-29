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

        // Get all dashboard data in parallel
        const [walletRes, profileRes, connectionsRes, statsRes] = await Promise.all([
            supabase.from('wallet_balances').select('*').eq('user_id', user.id).single(),
            supabase.from('profiles').select('*, current_tier:rebate_tiers(tier_name, rebate_boost_pct)').eq('id', user.id).single(),
            supabase.from('exchange_connections').select('id', { count: 'exact' }).eq('user_id', user.id).eq('is_active', true),
            supabase.from('trades').select('volume_usd, fee_usd').eq('user_id', user.id).gte('trade_timestamp', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        ])

        const totalVolume = statsRes.data?.reduce((sum, t) => sum + (t.volume_usd || 0), 0) || 0
        const totalFees = statsRes.data?.reduce((sum, t) => sum + (t.fee_usd || 0), 0) || 0

        return new Response(
            JSON.stringify({
                success: true,
                dashboard: {
                    wallet: {
                        available: walletRes.data?.available_balance || 0,
                        pending: walletRes.data?.pending_balance || 0,
                        total_earned: walletRes.data?.total_earned || 0
                    },
                    profile: {
                        full_name: profileRes.data?.full_name,
                        email: profileRes.data?.email,
                        tier: profileRes.data?.current_tier?.tier_name || 'Standard',
                        tier_boost: profileRes.data?.current_tier?.rebate_boost_pct || 0
                    },
                    stats: {
                        connected_exchanges: connectionsRes.count || 0,
                        monthly_volume: totalVolume,
                        monthly_fees: totalFees,
                        monthly_trades: statsRes.data?.length || 0
                    }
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
