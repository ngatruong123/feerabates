import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface SignupStep1Request {
    first_name: string
    last_name: string
    email: string
    phone_number?: string
    referral_code?: string
}

serve(async (req) => {
    // CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const body: SignupStep1Request = await req.json()
        const { first_name, last_name, email, phone_number, referral_code } = body

        // Validate required fields
        if (!body.first_name || !body.last_name || !body.email) {
            return new Response(
                JSON.stringify({ error: 'Missing required fields' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(body.email)) {
            return new Response(
                JSON.stringify({ error: 'Invalid email format' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Check if email already exists
        const { data: existingUser } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', body.email)
            .single()

        if (existingUser) {
            return new Response(
                JSON.stringify({ error: 'Email already registered' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Validate referral code if provided
        let referrer_id: string | null = null
        if (referral_code) {
            const { data: referrer } = await supabase
                .from('profiles')
                .select('id')
                .eq('referral_code', referral_code.toUpperCase())
                .single()

            if (referrer) {
                referrer_id = referrer.id
            }
        }

        // Create temporary session (store in KV or cache)
        // For now, we'll return the data and let frontend handle step 2
        const sessionId = crypto.randomUUID()

        // In production, store in KV store or cache
        // await kv.set(sessionId, { ...body, telegram_username: telegram }, { ex: 600 })

        return new Response(
            JSON.stringify({
                success: true,
                session_id: sessionId,
                next_step: 'create_password',
                // Temporary: return data for frontend to pass to step 2
                temp_data: {
                    first_name,
                    last_name,
                    email,
                    phone_number,
                    referrer_id,
                },
            }),
            { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    }
})
