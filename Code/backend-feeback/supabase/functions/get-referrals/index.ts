import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    if (req.method !== 'GET') {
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

        // Get user's profile with referral code
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id, referral_code')
            .eq('id', user.id)
            .single()

        if (profileError || !profile) {
            return new Response(
                JSON.stringify({ error: 'Profile not found' }),
                { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Get referrals made by this user
        const { data: referrals, error: referralsError } = await supabase
            .from('referrals')
            .select(`
                id,
                status,
                total_earnings,
                pending_earnings,
                created_at,
                referred:referred_id (
                    id,
                    email,
                    full_name,
                    created_at
                )
            `)
            .eq('referrer_id', user.id)
            .order('created_at', { ascending: false })

        if (referralsError) {
            return new Response(
                JSON.stringify({ error: referralsError.message }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Calculate stats
        const totalReferrals = referrals?.length || 0
        const activeReferrals = referrals?.filter(r => r.status === 'active').length || 0
        const totalEarnings = referrals?.reduce((sum, r) => sum + parseFloat(r.total_earnings || '0'), 0) || 0
        const pendingEarnings = referrals?.reduce((sum, r) => sum + parseFloat(r.pending_earnings || '0'), 0) || 0

        // Mask emails for privacy
        const maskEmail = (email: string) => {
            if (!email) return '***@***'
            const [local, domain] = email.split('@')
            if (!domain) return '***@***'
            const maskedLocal = local.length > 2
                ? local[0] + '***' + local[local.length - 1]
                : '***'
            return `${maskedLocal}@${domain}`
        }

        // Format referrals list
        const referralsList = referrals?.map(r => ({
            id: r.id,
            email_masked: maskEmail(r.referred?.email || ''),
            name_initial: r.referred?.full_name?.[0]?.toUpperCase() || '?',
            status: r.status,
            joined_at: r.referred?.created_at || r.created_at,
            total_earnings: parseFloat(r.total_earnings || '0'),
            pending_earnings: parseFloat(r.pending_earnings || '0')
        })) || []

        // Build dynamic referral link based on origin or env
        const origin = req.headers.get('origin') || Deno.env.get('PUBLIC_SITE_URL') || 'https://feeback.io'
        const referralLink = `${origin}/ref/${profile.referral_code}`

        return new Response(
            JSON.stringify({
                referral_code: profile.referral_code,
                referral_link: referralLink,
                stats: {
                    total_referrals: totalReferrals,
                    active_referrals: activeReferrals,
                    total_earnings: totalEarnings,
                    pending_earnings: pendingEarnings,
                    commission_rate: 20
                },
                referrals: referralsList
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
