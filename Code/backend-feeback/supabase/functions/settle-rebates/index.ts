import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Settlement period in hours (rebates become available after this time)
const SETTLEMENT_HOURS = 24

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
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        })

        // Calculate cutoff time (24 hours ago)
        const cutoffTime = new Date(Date.now() - SETTLEMENT_HOURS * 60 * 60 * 1000).toISOString()

        // Get all pending rebates older than settlement period
        const { data: pendingRebates, error: fetchError } = await supabase
            .from('rebates')
            .select('id, user_id, rebate_amount')
            .eq('status', 'pending')
            .lt('created_at', cutoffTime)
            .limit(1000)

        if (fetchError) {
            throw new Error(`Failed to fetch pending rebates: ${fetchError.message}`)
        }

        if (!pendingRebates || pendingRebates.length === 0) {
            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'No rebates ready for settlement',
                    rebates_settled: 0
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Group rebates by user
        const rebatesByUser = pendingRebates.reduce((acc, rebate) => {
            if (!acc[rebate.user_id]) {
                acc[rebate.user_id] = { ids: [], amount: 0 }
            }
            acc[rebate.user_id].ids.push(rebate.id)
            acc[rebate.user_id].amount += rebate.rebate_amount
            return acc
        }, {} as Record<string, { ids: string[], amount: number }>)

        let rebatesSettled = 0
        let totalSettledAmount = 0
        const errors: string[] = []

        for (const [userId, data] of Object.entries(rebatesByUser)) {
            try {
                // Update rebate status to confirmed
                const { error: updateError } = await supabase
                    .from('rebates')
                    .update({
                        status: 'confirmed',
                        settled_at: new Date().toISOString()
                    })
                    .in('id', data.ids)

                if (updateError) {
                    errors.push(`User ${userId}: ${updateError.message}`)
                    continue
                }

                // Transfer from pending to available in wallet
                const { data: wallet } = await supabase
                    .from('wallets')
                    .select('available, pending, total_earned')
                    .eq('user_id', userId)
                    .single()

                if (wallet) {
                    const newPending = Math.max(0, (wallet.pending || 0) - data.amount)
                    const newAvailable = (wallet.available || 0) + data.amount

                    await supabase
                        .from('wallets')
                        .update({
                            available: Math.round(newAvailable * 100) / 100,
                            pending: Math.round(newPending * 100) / 100,
                            updated_at: new Date().toISOString()
                        })
                        .eq('user_id', userId)
                }

                rebatesSettled += data.ids.length
                totalSettledAmount += data.amount

            } catch (err) {
                errors.push(`User ${userId}: ${err instanceof Error ? err.message : 'Unknown error'}`)
            }
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Settled rebates for ${Object.keys(rebatesByUser).length} users`,
                rebates_settled: rebatesSettled,
                total_settled_amount: Math.round(totalSettledAmount * 100) / 100,
                users_affected: Object.keys(rebatesByUser).length,
                errors: errors.length > 0 ? errors : undefined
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
