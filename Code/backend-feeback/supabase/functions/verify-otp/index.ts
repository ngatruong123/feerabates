import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface VerifyOTPRequest {
    user_id: string
    otp_code: string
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

        const body: VerifyOTPRequest = await req.json()

        // Hash the provided OTP
        const otpHash = await hashOTP(body.otp_code)

        // Find matching OTP
        const { data: otp, error: fetchError } = await supabase
            .from('email_otps')
            .select('*')
            .eq('user_id', body.user_id)
            .eq('purpose', body.purpose)
            .eq('otp_code', otpHash)
            .is('verified_at', null)
            .gt('expires_at', new Date().toISOString())
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (fetchError || !otp) {
            // Check if OTP exists but wrong code (increment attempts)
            const { data: existingOTP } = await supabase
                .from('email_otps')
                .select('*')
                .eq('user_id', body.user_id)
                .eq('purpose', body.purpose)
                .is('verified_at', null)
                .gt('expires_at', new Date().toISOString())
                .order('created_at', { ascending: false })
                .limit(1)
                .single()

            if (existingOTP) {
                const newAttempts = existingOTP.attempts + 1

                if (newAttempts >= existingOTP.max_attempts) {
                    // Max attempts reached - invalidate OTP
                    await supabase
                        .from('email_otps')
                        .update({ expires_at: new Date().toISOString() })
                        .eq('id', existingOTP.id)

                    return new Response(
                        JSON.stringify({ error: 'Max attempts reached. Please request a new OTP.' }),
                        { status: 400, headers: { 'Content-Type': 'application/json' } }
                    )
                }

                // Increment attempts
                await supabase
                    .from('email_otps')
                    .update({ attempts: newAttempts })
                    .eq('id', existingOTP.id)
            }

            return new Response(
                JSON.stringify({ error: 'Invalid or expired OTP code' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            )
        }

        // Mark OTP as verified
        await supabase
            .from('email_otps')
            .update({ verified_at: new Date().toISOString() })
            .eq('id', otp.id)

        // If email verification, update profile
        if (body.purpose === 'email_verification') {
            await supabase
                .from('profiles')
                .update({ email_verified: true })
                .eq('id', body.user_id)
        }

        return new Response(
            JSON.stringify({
                success: true,
                verified: true,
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
