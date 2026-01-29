import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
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

        // Use service role for full access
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


        // Parse URL to get exchange ID if present
        const url = new URL(req.url)
        const pathParts = url.pathname.split('/').filter(Boolean)
        const exchangeId = pathParts.length > 1 ? pathParts[pathParts.length - 1] : null

        // GET - List all exchanges or single exchange
        if (req.method === 'GET') {
            if (exchangeId && exchangeId !== 'admin-exchanges') {
                const { data, error } = await adminSupabase
                    .from('exchanges')
                    .select('*')
                    .eq('id', exchangeId)
                    .single()

                if (error) {
                    return new Response(
                        JSON.stringify({ error: 'Exchange not found' }),
                        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }
                return new Response(
                    JSON.stringify(data),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            const { data, error } = await adminSupabase
                .from('exchanges')
                .select('*')
                .order('created_at', { ascending: true })

            if (error) throw error

            return new Response(
                JSON.stringify({ exchanges: data || [] }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // POST - Create new exchange
        if (req.method === 'POST') {
            const body = await req.json()
            const { slug, name, rebate_rate, status, logo_url, referral_link, api_supported, description, features } = body

            if (!slug || !name) {
                return new Response(
                    JSON.stringify({ error: 'slug and name are required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            const { data, error } = await adminSupabase
                .from('exchanges')
                .insert({
                    slug: slug.toLowerCase().replace(/\s+/g, '-'),
                    name,
                    rebate_rate: rebate_rate || 20,
                    status: status || 'coming_soon',
                    logo_url,
                    referral_link,
                    api_supported: api_supported || false,
                    description,
                    features: features || []
                })
                .select()
                .single()

            if (error) {
                if (error.code === '23505') { // Unique violation
                    return new Response(
                        JSON.stringify({ error: 'Exchange with this slug already exists' }),
                        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }
                throw error
            }

            return new Response(
                JSON.stringify({ exchange: data, message: 'Exchange created successfully' }),
                { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // PUT - Update exchange
        if (req.method === 'PUT') {
            const body = await req.json()
            const { id, ...updateData } = body

            if (!id) {
                return new Response(
                    JSON.stringify({ error: 'Exchange ID is required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            const { data, error } = await adminSupabase
                .from('exchanges')
                .update(updateData)
                .eq('id', id)
                .select()
                .single()

            if (error) throw error

            return new Response(
                JSON.stringify({ exchange: data, message: 'Exchange updated successfully' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // DELETE - Delete exchange
        if (req.method === 'DELETE') {
            const body = await req.json()
            const { id } = body

            if (!id) {
                return new Response(
                    JSON.stringify({ error: 'Exchange ID is required' }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            const { error } = await adminSupabase
                .from('exchanges')
                .delete()
                .eq('id', id)

            if (error) throw error

            return new Response(
                JSON.stringify({ message: 'Exchange deleted successfully' }),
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
