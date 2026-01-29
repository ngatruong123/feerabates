import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
}

const ADMIN_EMAILS = ['admin@feeback.io', 'ngatruong@gmail.com']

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

        // ===== GET - List users or single user =====
        if (req.method === 'GET') {
            const url = new URL(req.url)
            const page = parseInt(url.searchParams.get('page') || '1')
            const limit = parseInt(url.searchParams.get('limit') || '20')
            const search = url.searchParams.get('search') || ''
            const userId = url.searchParams.get('user_id')

            // Single user detail
            if (userId) {
                const { data: profile, error: profileError } = await adminSupabase
                    .from('profiles')
                    .select('*')
                    .eq('id', userId)
                    .single()

                if (profileError || !profile) {
                    return new Response(
                        JSON.stringify({ error: 'User not found' }),
                        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }

                const { data: wallet } = await adminSupabase
                    .from('wallet_balances')
                    .select('*')
                    .eq('user_id', userId)
                    .single()

                const { data: connections } = await adminSupabase
                    .from('exchange_connections')
                    .select('*')
                    .eq('user_id', userId)

                const { data: trades } = await adminSupabase
                    .from('trades')
                    .select('*')
                    .eq('user_id', userId)
                    .order('trade_time', { ascending: false })
                    .limit(10)

                const { data: rebates } = await adminSupabase
                    .from('rebates')
                    .select('status, rebate_amount')
                    .eq('user_id', userId)

                const rebateSummary = { pending: 0, confirmed: 0, settled: 0, total: 0 }
                if (rebates) {
                    for (const r of rebates) {
                        rebateSummary.total += r.rebate_amount
                        if (r.status === 'pending') rebateSummary.pending += r.rebate_amount
                        else if (r.status === 'confirmed') rebateSummary.confirmed += r.rebate_amount
                        else if (r.status === 'settled') rebateSummary.settled += r.rebate_amount
                    }
                }

                const { data: withdrawals } = await adminSupabase
                    .from('withdrawals')
                    .select('*')
                    .eq('user_id', userId)
                    .order('requested_at', { ascending: false })
                    .limit(10)

                const { data: referrals } = await adminSupabase
                    .from('profiles')
                    .select('id, email, full_name, created_at')
                    .eq('referred_by', userId)

                return new Response(
                    JSON.stringify({
                        user: profile,
                        wallet: wallet || { available_balance: 0, pending_balance: 0, total_earned: 0 },
                        connections: connections || [],
                        rebate_summary: rebateSummary,
                        trades: trades || [],
                        withdrawals: withdrawals || [],
                        referrals: referrals || []
                    }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            // List all users with pagination
            const offset = (page - 1) * limit

            let query = adminSupabase
                .from('profiles')
                .select('*', { count: 'exact' })

            if (search) {
                query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`)
            }

            const { data: users, error: usersError, count } = await query
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1)

            if (usersError) throw usersError

            const userIds = users?.map(u => u.id) || []

            const { data: wallets } = await adminSupabase
                .from('wallet_balances')
                .select('user_id, available_balance, pending_balance, total_earned')
                .in('user_id', userIds)

            const { data: connectionCounts } = await adminSupabase
                .from('exchange_connections')
                .select('user_id, status')
                .in('user_id', userIds)
                .eq('status', 'active')

            const enrichedUsers = users?.map(u => {
                const wallet = wallets?.find(w => w.user_id === u.id)
                const connCount = connectionCounts?.filter(c => c.user_id === u.id).length || 0
                return {
                    ...u,
                    wallet: wallet || { available_balance: 0, pending_balance: 0, total_earned: 0 },
                    connections_count: connCount
                }
            })

            return new Response(
                JSON.stringify({
                    users: enrichedUsers || [],
                    pagination: { page, limit, total: count || 0, total_pages: Math.ceil((count || 0) / limit) }
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // ===== POST - Create new user =====
        if (req.method === 'POST') {
            const body = await req.json()
            const { email, password, full_name, first_name, last_name, is_admin } = body


            if (!email || !password) {
                return new Response(
                    JSON.stringify({ error: 'Email and password are required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            // Validate password strength
            if (password.length < 8) {
                return new Response(
                    JSON.stringify({ error: 'Password must be at least 8 characters' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            // Parse full_name into first_name and last_name if provided
            let firstName = first_name || ''
            let lastName = last_name || ''
            if (full_name && !first_name) {
                const nameParts = full_name.trim().split(' ')
                firstName = nameParts[0] || ''
                lastName = nameParts.slice(1).join(' ') || ''
            }

            // Create auth user with parsed names in metadata
            // The trigger reads first_name/last_name from raw_user_meta_data
            const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
                email,
                password,
                email_confirm: true,
                user_metadata: {
                    first_name: firstName || 'User',  // Default fallback
                    last_name: lastName
                }
            })

            if (authError) {
                return new Response(
                    JSON.stringify({ error: authError.message }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            // Wait for trigger to create profile
            await new Promise(resolve => setTimeout(resolve, 500))

            // Update profile with is_admin and ensure names are correct
            if (authData.user) {
                const updateData: Record<string, any> = {
                    is_admin: is_admin === true  // Explicitly set is_admin
                }

                // Update names if provided (in case trigger used defaults)
                if (firstName) updateData.first_name = firstName
                if (lastName !== undefined) updateData.last_name = lastName


                const { data: updateResult, error: updateError } = await adminSupabase
                    .from('profiles')
                    .update(updateData)
                    .eq('id', authData.user.id)
                    .select()

                // Silently handle update result - error not critical since user was created
            }

            return new Response(
                JSON.stringify({ user: authData.user, message: 'User created successfully' }),
                { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // ===== PUT - Update user =====
        if (req.method === 'PUT') {
            const body = await req.json()
            // full_name is a GENERATED column (first_name || ' ' || last_name)
            // So we need to update first_name and last_name instead
            const { user_id, full_name, first_name, last_name, email, is_admin } = body

            if (!user_id) {
                return new Response(
                    JSON.stringify({ error: 'user_id is required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            try {
                // Build update data - note: full_name is generated, update first_name/last_name
                const updateData: Record<string, any> = {}

                // If full_name is provided, parse it into first_name and last_name
                if (full_name !== undefined) {
                    const nameParts = full_name.trim().split(' ')
                    updateData.first_name = nameParts[0] || ''
                    updateData.last_name = nameParts.slice(1).join(' ') || ''
                }

                // Direct first_name/last_name takes precedence
                if (first_name !== undefined) updateData.first_name = first_name
                if (last_name !== undefined) updateData.last_name = last_name
                if (is_admin !== undefined) updateData.is_admin = is_admin
                if (email !== undefined) updateData.email = email

                if (Object.keys(updateData).length === 0) {
                    return new Response(
                        JSON.stringify({ error: 'No fields to update' }),
                        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }

                const { data, error: profileError } = await adminSupabase
                    .from('profiles')
                    .update(updateData)
                    .eq('id', user_id)
                    .select()
                    .single()

                if (profileError) {
                    console.error('Profile update error:', profileError)
                    return new Response(
                        JSON.stringify({ error: `Failed to update profile: ${profileError.message}` }),
                        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }

                // Update email in auth if changed
                if (email) {
                    const { error: authError } = await adminSupabase.auth.admin.updateUserById(user_id, { email })
                    if (authError) {
                        console.error('Auth email update error:', authError)
                        // Don't fail the request, just log the error
                    }
                }

                return new Response(
                    JSON.stringify({ user: data, message: 'User updated successfully' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            } catch (updateError) {
                console.error('Update user error:', updateError)
                const errMsg = updateError instanceof Error ? updateError.message : 'Unknown update error'
                return new Response(
                    JSON.stringify({ error: `Failed to update user: ${errMsg}` }),
                    { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }
        }

        // ===== PATCH - Toggle admin status =====
        if (req.method === 'PATCH') {
            const body = await req.json()
            const { user_id, is_admin } = body

            if (!user_id || is_admin === undefined) {
                return new Response(
                    JSON.stringify({ error: 'user_id and is_admin are required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            const { data, error } = await adminSupabase
                .from('profiles')
                .update({ is_admin })
                .eq('id', user_id)
                .select()
                .single()

            if (error) throw error

            return new Response(
                JSON.stringify({
                    user: data,
                    message: is_admin ? 'User promoted to admin' : 'Admin status removed'
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // ===== DELETE - Delete user =====
        if (req.method === 'DELETE') {
            const body = await req.json()
            const { user_id } = body

            if (!user_id) {
                return new Response(
                    JSON.stringify({ error: 'user_id is required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            try {
                // Delete related data first (cascade delete)
                // Order matters: delete child records before parent

                // 1. Delete rebates
                await adminSupabase.from('rebates').delete().eq('user_id', user_id)

                // 2. Delete trades
                await adminSupabase.from('trades').delete().eq('user_id', user_id)

                // 3. Delete withdrawals
                await adminSupabase.from('withdrawals').delete().eq('user_id', user_id)

                // 4. Delete wallet balances
                await adminSupabase.from('wallet_balances').delete().eq('user_id', user_id)

                // 5. Delete exchange connections
                await adminSupabase.from('exchange_connections').delete().eq('user_id', user_id)

                // 6. Clear referrals (set referred_by to null for users referred by this user)
                await adminSupabase.from('profiles').update({ referred_by: null }).eq('referred_by', user_id)

                // 7. Delete profile
                await adminSupabase.from('profiles').delete().eq('id', user_id)

                // 8. Finally delete from auth
                const { error: authError } = await adminSupabase.auth.admin.deleteUser(user_id)

                if (authError) {
                    console.error('Auth delete error:', authError)
                    throw new Error(`Failed to delete auth user: ${authError.message}`)
                }

                return new Response(
                    JSON.stringify({ message: 'User deleted successfully' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            } catch (deleteError) {
                console.error('Delete user error:', deleteError)
                const errMsg = deleteError instanceof Error ? deleteError.message : 'Unknown delete error'
                return new Response(
                    JSON.stringify({ error: `Failed to delete user: ${errMsg}` }),
                    { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }
        }

        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        return new Response(
            JSON.stringify({ error: message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
