import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const ADMIN_EMAILS = ['admin@feeback.io', 'ngatruong@gmail.com']

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    if (req.method !== 'GET') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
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

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        })

        // Check admin status from profiles table OR fallback to email list
        const { data: profile } = await adminSupabase
            .from('profiles')
            .select('is_admin')
            .eq('id', user.id)
            .single()

        const isAdmin = profile?.is_admin === true || ADMIN_EMAILS.includes(user.email || '')

        if (!isAdmin) {
            return new Response(
                JSON.stringify({ error: 'Admin access required' }),
                { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }


        const url = new URL(req.url)
        const period = url.searchParams.get('period') || '30' // days

        const now = new Date()
        const startDate = new Date(now.getTime() - parseInt(period) * 24 * 60 * 60 * 1000)

        // Get user signups over time
        const { data: userSignups } = await adminSupabase
            .from('profiles')
            .select('created_at')
            .gte('created_at', startDate.toISOString())
            .order('created_at', { ascending: true })

        // Group by date
        const signupsByDate: Record<string, number> = {}
        for (const u of userSignups || []) {
            const date = u.created_at.split('T')[0]
            signupsByDate[date] = (signupsByDate[date] || 0) + 1
        }

        // Get trades over time
        const { data: trades } = await adminSupabase
            .from('trades')
            .select('trade_time, fee_paid, exchange_slug')
            .gte('trade_time', startDate.toISOString())
            .order('trade_time', { ascending: true })

        // Group trades by date
        const tradesByDate: Record<string, { count: number; volume: number }> = {}
        const feesByExchange: Record<string, number> = {}

        for (const t of trades || []) {
            const date = t.trade_time.split('T')[0]
            if (!tradesByDate[date]) {
                tradesByDate[date] = { count: 0, volume: 0 }
            }
            tradesByDate[date].count++
            tradesByDate[date].volume += t.fee_paid || 0

            // Group by exchange
            const ex = t.exchange_slug || 'unknown'
            feesByExchange[ex] = (feesByExchange[ex] || 0) + (t.fee_paid || 0)
        }

        // Get withdrawals
        const { data: withdrawals } = await adminSupabase
            .from('withdrawals')
            .select('amount, status, requested_at')
            .gte('requested_at', startDate.toISOString())

        const withdrawalsByDate: Record<string, number> = {}
        let totalWithdrawn = 0
        let totalPending = 0

        for (const w of withdrawals || []) {
            const date = w.requested_at.split('T')[0]
            if (w.status === 'completed') {
                withdrawalsByDate[date] = (withdrawalsByDate[date] || 0) + w.amount
                totalWithdrawn += w.amount
            } else if (w.status === 'pending') {
                totalPending += w.amount
            }
        }

        // Get rebates
        const { data: rebates } = await adminSupabase
            .from('rebates')
            .select('rebate_amount, created_at, status')
            .gte('created_at', startDate.toISOString())

        let totalRebates = 0
        let confirmedRebates = 0
        for (const r of rebates || []) {
            totalRebates += r.rebate_amount
            if (r.status === 'confirmed' || r.status === 'settled') {
                confirmedRebates += r.rebate_amount
            }
        }

        // Summary stats
        const { count: totalUsers } = await adminSupabase
            .from('profiles')
            .select('id', { count: 'exact', head: true })

        const { count: activeConnections } = await adminSupabase
            .from('exchange_connections')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'active')

        return new Response(
            JSON.stringify({
                period: parseInt(period),
                summary: {
                    total_users: totalUsers || 0,
                    active_connections: activeConnections || 0,
                    new_signups: userSignups?.length || 0,
                    total_trades: trades?.length || 0,
                    total_fees: trades?.reduce((sum, t) => sum + (t.fee_paid || 0), 0) || 0,
                    total_rebates: totalRebates,
                    confirmed_rebates: confirmedRebates,
                    total_withdrawn: totalWithdrawn,
                    pending_withdrawals: totalPending,
                },
                charts: {
                    user_signups: Object.entries(signupsByDate).map(([date, count]) => ({ date, count })),
                    trades: Object.entries(tradesByDate).map(([date, data]) => ({ date, ...data })),
                    withdrawals: Object.entries(withdrawalsByDate).map(([date, amount]) => ({ date, amount })),
                    fees_by_exchange: Object.entries(feesByExchange).map(([exchange, amount]) => ({ exchange, amount })),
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
