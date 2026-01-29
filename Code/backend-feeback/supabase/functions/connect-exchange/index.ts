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

        const { exchange_id, uid } = await req.json()

        // Validate required fields
        if (!exchange_id) {
            return new Response(
                JSON.stringify({ error: 'exchange_id is required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (!uid || uid.trim() === '') {
            return new Response(
                JSON.stringify({ error: 'Exchange UID is required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Use service role for database operations
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        })

        // Check if exchange exists - first try by slug (most common), then by UUID
        // Avoid string interpolation in .or() to prevent SQL injection
        let exchange = null

        // First try by slug (safe query)
        const { data: bySlug } = await adminSupabase
            .from('exchange_configs')
            .select('id, exchange_slug, display_name')
            .eq('exchange_slug', exchange_id)
            .single()

        if (bySlug) {
            exchange = bySlug
        } else {
            // Try by UUID if slug didn't match (validate UUID format first)
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            if (uuidRegex.test(exchange_id)) {
                const { data: byId } = await adminSupabase
                    .from('exchange_configs')
                    .select('id, exchange_slug, display_name')
                    .eq('id', exchange_id)
                    .single()
                exchange = byId
            }
        }

        if (!exchange) {
            return new Response(
                JSON.stringify({ error: 'Exchange not found' }),
                { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Check for existing connection (using exchange_slug as FK)
        const { data: existing } = await adminSupabase
            .from('exchange_connections')
            .select('id')
            .eq('user_id', user.id)
            .eq('exchange_slug', exchange.exchange_slug)
            .single()

        if (existing) {
            return new Response(
                JSON.stringify({ error: 'Exchange already connected' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Create connection with UID (referral-based model)
        const { data: connection, error: connError } = await adminSupabase
            .from('exchange_connections')
            .insert({
                user_id: user.id,
                exchange_slug: exchange.exchange_slug,
                exchange_uid: uid.trim(),
                connection_type: 'uid',
                status: 'pending',
                verification_status: 'verifying'
            })
            .select()
            .single()

        if (connError) {
            return new Response(
                JSON.stringify({ error: connError.message }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Successfully connected to ${exchange.display_name}`,
                connection: {
                    id: connection.id,
                    exchange_slug: connection.exchange_slug,
                    exchange_name: exchange.display_name,
                    exchange_uid: connection.exchange_uid,
                    status: connection.status,
                    created_at: connection.created_at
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
