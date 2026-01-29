import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Admin emails allowed to use this endpoint
const ADMIN_EMAILS = ['admin@feeback.io', 'ngatruong@gmail.com']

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

        const { user_id, batch_all } = await req.json()

        // Use service role for admin operations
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


        // Get pending rebates
        let query = adminSupabase
            .from('rebates')
            .select('id, user_id, rebate_amount')
            .eq('status', 'confirmed')
            .eq('rebate_type', 'platform_bonus')

        if (!batch_all && user_id) {
            query = query.eq('user_id', user_id)
        }

        const { data: pendingRebates, error: rebatesError } = await query

        if (rebatesError) {
            throw new Error(`Failed to fetch rebates: ${rebatesError.message}`)
        }

        if (!pendingRebates || pendingRebates.length === 0) {
            return new Response(
                JSON.stringify({ success: true, message: 'No pending rebates to settle', settled: 0 }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Group by user for batch wallet updates
        const userTotals: Record<string, number> = {}
        for (const rebate of pendingRebates) {
            userTotals[rebate.user_id] = (userTotals[rebate.user_id] || 0) + rebate.rebate_amount
        }

        // Update rebates to settled
        const rebateIds = pendingRebates.map(r => r.id)
        const { error: updateError } = await adminSupabase
            .from('rebates')
            .update({ status: 'settled', settled_at: new Date().toISOString() })
            .in('id', rebateIds)

        if (updateError) {
            throw new Error(`Failed to update rebates: ${updateError.message}`)
        }

        // Update wallet balances
        let usersUpdated = 0
        for (const [userId, totalAmount] of Object.entries(userTotals)) {
            const { error: walletError } = await adminSupabase.rpc('settle_user_rebates', {
                p_user_id: userId,
                p_amount: totalAmount
            })

            if (!walletError) {
                usersUpdated++
            }
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Settled ${pendingRebates.length} rebates for ${usersUpdated} users`,
                rebates_settled: pendingRebates.length,
                users_updated: usersUpdated,
                total_amount: Object.values(userTotals).reduce((a, b) => a + b, 0)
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
