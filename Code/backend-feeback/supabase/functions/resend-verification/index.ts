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

    try {
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // Get user from auth header
        const authHeader = req.headers.get('Authorization')
        if (!authHeader) {
            return new Response(
                JSON.stringify({ error: 'Authorization required' }),
                { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        const accessToken = authHeader.replace('Bearer ', '')
        const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken)

        if (authError || !user) {
            return new Response(
                JSON.stringify({ error: 'Invalid session' }),
                { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Check if email is already verified
        if (user.email_confirmed_at) {
            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'Email is already verified'
                }),
                { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Resend verification email
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? ''
        )

        const { error: resendError } = await supabaseClient.auth.resend({
            type: 'signup',
            email: user.email!,
            options: {
                emailRedirectTo: `${Deno.env.get('APP_URL') || 'https://feeback.io'}/verify-email`,
            }
        })

        if (resendError) {
            // Rate limiting or other error
            return new Response(
                JSON.stringify({ error: resendError.message }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: 'Verification email sent. Please check your inbox.'
            }),
            { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    } catch (error: any) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        )
    }
})
