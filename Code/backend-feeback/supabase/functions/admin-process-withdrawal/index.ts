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

        const { withdrawal_id, action, tx_hash, rejection_reason } = await req.json()

        if (!withdrawal_id || !action) {
            return new Response(
                JSON.stringify({ error: 'withdrawal_id and action are required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (!['approve', 'reject'].includes(action)) {
            return new Response(
                JSON.stringify({ error: 'Action must be "approve" or "reject"' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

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


        // Get withdrawal request
        const { data: withdrawal, error: withdrawalError } = await adminSupabase
            .from('withdrawals')
            .select('*')
            .eq('id', withdrawal_id)
            .single()

        if (withdrawalError || !withdrawal) {
            return new Response(
                JSON.stringify({ error: 'Withdrawal request not found' }),
                { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (withdrawal.status !== 'pending') {
            return new Response(
                JSON.stringify({ error: `Withdrawal already ${withdrawal.status}` }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (action === 'approve') {
            // Approve withdrawal
            const { error: updateError } = await adminSupabase
                .from('withdrawals')
                .update({
                    status: 'completed',
                    tx_hash: tx_hash || null,
                    processed_at: new Date().toISOString(),
                    processed_by: user.id
                })
                .eq('id', withdrawal_id)

            if (updateError) {
                throw new Error(`Failed to approve: ${updateError.message}`)
            }

            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'Withdrawal approved successfully',
                    withdrawal_id,
                    amount: withdrawal.amount,
                    wallet_address: withdrawal.wallet_address,
                    tx_hash: tx_hash || null
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        } else {
            // Reject withdrawal - refund to wallet
            const { error: updateError } = await adminSupabase
                .from('withdrawals')
                .update({
                    status: 'rejected',
                    rejection_reason: rejection_reason || 'Rejected by admin',
                    processed_at: new Date().toISOString(),
                    processed_by: user.id
                })
                .eq('id', withdrawal_id)

            if (updateError) {
                throw new Error(`Failed to reject: ${updateError.message}`)
            }

            // Refund amount to wallet
            await adminSupabase.rpc('refund_withdrawal', {
                p_user_id: withdrawal.user_id,
                p_amount: withdrawal.amount
            })

            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'Withdrawal rejected and refunded',
                    withdrawal_id,
                    amount: withdrawal.amount,
                    refunded: true
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        return new Response(
            JSON.stringify({ error: message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
