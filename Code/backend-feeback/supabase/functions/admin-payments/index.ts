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

        // Parse query params
        const url = new URL(req.url)
        const page = parseInt(url.searchParams.get('page') || '1')
        const limit = parseInt(url.searchParams.get('limit') || '20')
        const status = url.searchParams.get('status') || '' // pending, completed, rejected
        const dateFrom = url.searchParams.get('date_from') || ''
        const dateTo = url.searchParams.get('date_to') || ''

        // Use service role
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


        const offset = (page - 1) * limit

        let query = adminSupabase
            .from('withdrawals')
            .select(`
                id, user_id, amount, wallet_address, wallet_network, 
                status, tx_hash, rejection_reason,
                requested_at, processed_at, processed_by,
                profiles(email, full_name)
            `, { count: 'exact' })

        // Apply filters
        if (status) {
            query = query.eq('status', status)
        }
        if (dateFrom) {
            query = query.gte('requested_at', dateFrom)
        }
        if (dateTo) {
            query = query.lte('requested_at', dateTo)
        }

        const { data: withdrawals, error: withdrawalsError, count } = await query
            .order('requested_at', { ascending: false })
            .range(offset, offset + limit - 1)

        if (withdrawalsError) {
            throw new Error(withdrawalsError.message)
        }

        // Calculate stats
        const { data: stats } = await adminSupabase
            .from('withdrawals')
            .select('status, amount')

        let totalPaid = 0
        let totalPending = 0
        let totalRejected = 0
        let countCompleted = 0
        let countPending = 0
        let countRejected = 0

        if (stats) {
            for (const w of stats) {
                if (w.status === 'completed') {
                    totalPaid += w.amount
                    countCompleted++
                } else if (w.status === 'pending') {
                    totalPending += w.amount
                    countPending++
                } else if (w.status === 'rejected') {
                    totalRejected += w.amount
                    countRejected++
                }
            }
        }

        return new Response(
            JSON.stringify({
                withdrawals: withdrawals || [],
                pagination: {
                    page,
                    limit,
                    total: count || 0,
                    total_pages: Math.ceil((count || 0) / limit)
                },
                stats: {
                    total_paid: totalPaid,
                    total_pending: totalPending,
                    total_rejected: totalRejected,
                    count_completed: countCompleted,
                    count_pending: countPending,
                    count_rejected: countRejected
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
