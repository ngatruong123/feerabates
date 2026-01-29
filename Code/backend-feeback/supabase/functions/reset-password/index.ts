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

        const { token, password } = await req.json()

        if (!password) {
            return new Response(
                JSON.stringify({ error: 'Password is required' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        if (password.length < 8) {
            return new Response(
                JSON.stringify({ error: 'Password must be at least 8 characters' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Get user from the reset token
        // In a real flow, the token comes from Supabase's email reset link
        // which will set the session automatically
        const authHeader = req.headers.get('Authorization')

        if (!authHeader && !token) {
            return new Response(
                JSON.stringify({ error: 'Authentication required' }),
                { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // If token is provided, verify and exchange for session
        let userId: string | undefined

        if (token) {
            // Verify the token (this would be the access_token from the reset email link)
            const { data: { user }, error: verifyError } = await supabaseAdmin.auth.getUser(token)

            if (verifyError || !user) {
                return new Response(
                    JSON.stringify({ error: 'Invalid or expired reset token' }),
                    { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
                )
            }
            userId = user.id
        } else if (authHeader) {
            // Use access token from header
            const accessToken = authHeader.replace('Bearer ', '')
            const { data: { user }, error: verifyError } = await supabaseAdmin.auth.getUser(accessToken)

            if (verifyError || !user) {
                return new Response(
                    JSON.stringify({ error: 'Invalid session' }),
                    { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
                )
            }
            userId = user.id
        }

        if (!userId) {
            return new Response(
                JSON.stringify({ error: 'Could not identify user' }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        // Update the user's password
        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
            password: password
        })

        if (updateError) {
            return new Response(
                JSON.stringify({ error: updateError.message }),
                { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            )
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: 'Password has been reset successfully'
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
