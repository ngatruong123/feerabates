import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface GenerateOTPRequest {
    user_id: string
    purpose: 'withdrawal' | 'email_verification' | '2fa_setup'
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', {
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
            },
        })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const body: GenerateOTPRequest = await req.json()

        // Generate 6-digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString()

        // Hash OTP before storing
        const otpHash = await hashOTP(otpCode)

        // Get user email
        const { data: user } = await supabase
            .from('profiles')
            .select('email, first_name')
            .eq('id', body.user_id)
            .single()

        if (!user) {
            return new Response(
                JSON.stringify({ error: 'User not found' }),
                { status: 404, headers: { 'Content-Type': 'application/json' } }
            )
        }

        // Store OTP in database
        const { error: insertError } = await supabase
            .from('email_otps')
            .insert({
                user_id: body.user_id,
                otp_code: otpHash,
                purpose: body.purpose,
                expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
            })

        if (insertError) throw insertError

        // Send email with OTP
        // TODO: Integrate with Resend or SendGrid
        // For now, just log (in production, send real email)
        console.log(`OTP for ${user.email}: ${otpCode}`)

        // In development, return OTP in response (REMOVE in production!)
        const isDevelopment = Deno.env.get('ENVIRONMENT') === 'development'

        return new Response(
            JSON.stringify({
                success: true,
                expires_in: 600, // 10 minutes
                email_sent_to: user.email,
                ...(isDevelopment && { otp_code: otpCode }), // Only in dev!
            }),
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
            }
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        )
    }
})

async function hashOTP(otp: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(otp)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}
