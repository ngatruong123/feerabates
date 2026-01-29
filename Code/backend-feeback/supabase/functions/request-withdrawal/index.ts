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

    if (req.method !== 'POST') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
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

        const { amount, wallet_address, wallet_network, otp_code } = await req.json()

        // Validate
        if (!amount || amount <= 0) {
            return new Response(
                JSON.stringify({ error: 'Invalid withdrawal amount' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (!wallet_address) {
            return new Response(
                JSON.stringify({ error: 'Wallet address is required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (!otp_code) {
            return new Response(
                JSON.stringify({ error: 'OTP code is required for withdrawals' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Verify OTP
        const { data: otp, error: otpError } = await supabase
            .from('email_otps')
            .select('*')
            .eq('user_id', user.id)
            .eq('otp_code', otp_code)
            .eq('purpose', 'withdrawal')
            .eq('is_used', false)
            .gt('expires_at', new Date().toISOString())
            .single()

        if (otpError || !otp) {
            return new Response(
                JSON.stringify({ error: 'Invalid or expired OTP code' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Mark OTP as used
        await supabase
            .from('email_otps')
            .update({ is_used: true })
            .eq('id', otp.id)

        // Use atomic function to prevent race condition
        // This function checks balance and creates withdrawal in single transaction
        const { data: result, error: rpcError } = await supabase.rpc('process_withdrawal_request', {
            p_user_id: user.id,
            p_amount: amount,
            p_wallet_address: wallet_address,
            p_wallet_network: wallet_network || 'USDT-TRC20'
        })

        if (rpcError) {
            return new Response(
                JSON.stringify({ error: rpcError.message }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Check result from atomic function
        const withdrawalResult = result?.[0]
        if (!withdrawalResult?.success) {
            return new Response(
                JSON.stringify({ error: withdrawalResult?.error_message || 'Withdrawal failed' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: 'Withdrawal request submitted',
                withdrawal: {
                    id: withdrawalResult.withdrawal_id,
                    amount: amount,
                    wallet_address: wallet_address,
                    wallet_network: wallet_network || 'USDT-TRC20',
                    status: 'pending',
                    requested_at: new Date().toISOString()
                }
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
