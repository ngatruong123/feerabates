import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface SignupStep2Request {
    session_id: string
    password: string
    // Accept either field name for password confirmation
    password_confirmation?: string
    confirm_password?: string
    // Accept temp_data from step1
    temp_data?: {
        first_name: string
        last_name: string
        email: string
        phone_number?: string
        referrer_id?: string
    }
    // Or direct fields
    first_name?: string
    last_name?: string
    email?: string
    phone_number?: string
    referrer_id?: string
}

serve(async (req) => {
    // CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? ''
        )

        const body: SignupStep2Request = await req.json()

        // Get password confirmation from either field
        const passwordConfirmation = body.password_confirmation || body.confirm_password

        // Validate passwords match
        if (passwordConfirmation && body.password !== passwordConfirmation) {
            return new Response(
                JSON.stringify({ error: 'Passwords do not match' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Get user data from temp_data or direct fields
        const userData = body.temp_data || {
            first_name: body.first_name,
            last_name: body.last_name,
            email: body.email,
            phone_number: body.phone_number,
            referrer_id: body.referrer_id
        }

        // Validate required data
        if (!userData.first_name || !userData.last_name || !userData.email) {
            return new Response(
                JSON.stringify({ error: 'Missing user data. Provide temp_data or individual fields.' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Validate password strength
        if (body.password.length < 8) {
            return new Response(
                JSON.stringify({ error: 'Password must be at least 8 characters' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Build user metadata - only include referrer_id if it has a value
        const userMetadata: Record<string, any> = {
            first_name: userData.first_name,
            last_name: userData.last_name,
        }
        if (userData.phone_number) {
            userMetadata.phone_number = userData.phone_number
        }
        if (userData.referrer_id && userData.referrer_id !== 'null') {
            userMetadata.referrer_id = userData.referrer_id
        }

        // Create user with Supabase Auth (using admin client)
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: userData.email,
            password: body.password,
            email_confirm: true, // Auto-confirm email
            user_metadata: userMetadata,
        })

        if (authError) {
            console.error('Auth error:', authError)
            return new Response(
                JSON.stringify({ error: authError.message, details: authError }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Auto sign-in to get tokens (using client with anon key)
        const { data: sessionData, error: signInError } = await supabaseClient.auth.signInWithPassword({
            email: userData.email,
            password: body.password,
        })

        if (signInError) {
            return new Response(
                JSON.stringify({ error: signInError.message }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        return new Response(
            JSON.stringify({
                access_token: sessionData.session?.access_token,
                refresh_token: sessionData.session?.refresh_token,
                expires_in: sessionData.session?.expires_in,
                user: {
                    id: sessionData.user?.id,
                    email: sessionData.user?.email,
                    full_name: userData.first_name + ' ' + userData.last_name,
                    created_at: sessionData.user?.created_at,
                },
            }),
            { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    } catch (error: any) {
        console.error('Signup error:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    }
})
