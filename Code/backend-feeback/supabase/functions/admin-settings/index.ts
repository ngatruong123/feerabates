import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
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


        // GET - Get all settings
        if (req.method === 'GET') {
            const { data, error } = await adminSupabase
                .from('system_settings')
                .select('*')
                .order('key')

            if (error) throw error

            // Convert array to object for easier frontend use
            const settings: Record<string, any> = {}
            for (const row of data || []) {
                settings[row.key] = row.value
            }

            return new Response(
                JSON.stringify({ settings, raw: data }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // PUT - Update settings
        if (req.method === 'PUT') {
            const body = await req.json()
            const { key, value } = body

            if (!key || value === undefined) {
                return new Response(
                    JSON.stringify({ error: 'key and value are required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            const { data, error } = await adminSupabase
                .from('system_settings')
                .upsert({
                    key,
                    value,
                    updated_by: user.id
                }, { onConflict: 'key' })
                .select()
                .single()

            if (error) throw error

            return new Response(
                JSON.stringify({ setting: data, message: 'Setting updated successfully' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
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
