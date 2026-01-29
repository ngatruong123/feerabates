import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface SignInRequest {
    email: string
    password: string
    remember_me?: boolean
}

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? ''
        )

        const body: SignInRequest = await req.json()

        // Validate required fields
        if (!body.email || !body.password) {
            return new Response(
                JSON.stringify({ error: 'Email and password are required' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Sign in with Supabase Auth
        const { data, error } = await supabase.auth.signInWithPassword({
            email: body.email,
            password: body.password,
        })

        if (error) {
            return new Response(
                JSON.stringify({ error: 'Invalid email or password' }),
                { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Calculate token expiry based on remember_me
        const expiresIn = body.remember_me ? 604800 : 3600 // 7 days : 1 hour

        // Store session in user_sessions table
        if (body.remember_me && data.session) {
            const userAgent = req.headers.get('user-agent') || 'unknown'
            const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'

            await supabase
                .from('user_sessions')
                .insert({
                    user_id: data.user.id,
                    refresh_token_hash: await hashToken(data.session.refresh_token),
                    expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
                    remember_me: true,
                    user_agent: userAgent,
                    ip_address: ipAddress,
                })
        }

        return new Response(
            JSON.stringify({
                access_token: data.session?.access_token,
                refresh_token: data.session?.refresh_token,
                expires_in: expiresIn,
                user: {
                    id: data.user?.id,
                    email: data.user?.email,
                    full_name: data.user?.user_metadata?.first_name + ' ' + data.user?.user_metadata?.last_name,
                },
            }),
            {
                headers: { 'Content-Type': 'application/json', ...corsHeaders },
            }
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    }
})

// Helper function to hash token
async function hashToken(token: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(token)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}
