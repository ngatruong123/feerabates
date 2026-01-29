import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Fallback admin emails (for backwards compatibility)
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

        // Use service role to check admin status from profiles table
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

        // Get pending withdrawals
        const { data: pendingWithdrawals } = await adminSupabase
            .from('withdrawals')
            .select(`
                id, user_id, amount, wallet_address, wallet_network, 
                status, requested_at,
                profiles(email, full_name)
            `)
            .eq('status', 'pending')
            .order('requested_at', { ascending: true })

        // Get pending rebates grouped by user
        const { data: pendingRebates } = await adminSupabase
            .from('rebates')
            .select('user_id, rebate_amount, profiles(email, full_name)')
            .eq('status', 'confirmed')
            .eq('rebate_type', 'platform_bonus')

        // Group rebates by user
        const rebatesByUser: Record<string, { email: string; full_name: string; total: number; count: number }> = {}
        if (pendingRebates) {
            for (const rebate of pendingRebates) {
                const userId = rebate.user_id
                if (!rebatesByUser[userId]) {
                    rebatesByUser[userId] = {
                        email: (rebate.profiles as any)?.email || '',
                        full_name: (rebate.profiles as any)?.full_name || '',
                        total: 0,
                        count: 0
                    }
                }
                rebatesByUser[userId].total += rebate.rebate_amount
                rebatesByUser[userId].count++
            }
        }

        // Get platform stats
        const { count: userCount } = await adminSupabase
            .from('profiles')
            .select('id', { count: 'exact', head: true })

        const { count: connectionCount } = await adminSupabase
            .from('exchange_connections')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'active')

        const { data: totalEarned } = await adminSupabase
            .from('wallet_balances')
            .select('total_earned')

        const { data: totalFees } = await adminSupabase
            .from('trades')
            .select('fee_paid')

        return new Response(
            JSON.stringify({
                is_admin: true,
                pending_withdrawals: pendingWithdrawals || [],
                pending_rebates: Object.entries(rebatesByUser).map(([user_id, data]) => ({
                    user_id,
                    ...data
                })),
                stats: {
                    total_users: userCount || 0,
                    active_connections: connectionCount || 0,
                    pending_withdrawal_count: pendingWithdrawals?.length || 0,
                    pending_withdrawal_amount: pendingWithdrawals?.reduce((sum, w) => sum + w.amount, 0) || 0,
                    pending_rebate_users: Object.keys(rebatesByUser).length,
                    pending_rebate_amount: Object.values(rebatesByUser).reduce((sum, r) => sum + r.total, 0),
                    total_earned_all_time: totalEarned?.reduce((sum, w) => sum + (w.total_earned || 0), 0) || 0,
                    total_fees_tracked: totalFees?.reduce((sum, t) => sum + (t.fee_paid || 0), 0) || 0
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
