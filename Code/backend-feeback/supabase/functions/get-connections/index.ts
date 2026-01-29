import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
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

        // Get user's connected exchanges - simplified query without join
        const { data: connections, error: connError } = await supabase
            .from('exchange_connections')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

        if (connError) {
            return new Response(
                JSON.stringify({ error: connError.message }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Get exchange details separately if connections exist
        let enrichedConnections = connections
        if (connections && connections.length > 0) {
            const exchangeIds = [...new Set(connections.map(c => c.exchange_id))]
            const { data: exchanges } = await supabase
                .from('exchange_configs')
                .select('*')
                .in('id', exchangeIds)

            const exchangeMap = new Map(exchanges?.map(e => [e.id, e]) || [])
            enrichedConnections = connections.map(conn => ({
                ...conn,
                exchange: exchangeMap.get(conn.exchange_id) || null
            }))
        }

        return new Response(
            JSON.stringify({
                success: true,
                connections: enrichedConnections,
                count: connections.length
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
