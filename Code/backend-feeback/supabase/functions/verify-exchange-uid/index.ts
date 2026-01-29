import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// UID validation patterns for each exchange
const UID_PATTERNS: Record<string, { pattern: RegExp; minLength: number; maxLength: number; description: string }> = {
    binance: {
        pattern: /^\d{8,12}$/,
        minLength: 8,
        maxLength: 12,
        description: '8-12 digit numeric UID'
    },
    okx: {
        pattern: /^[A-Za-z0-9]{8,20}$/,
        minLength: 8,
        maxLength: 20,
        description: '8-20 character alphanumeric UID'
    },
    bybit: {
        pattern: /^\d{6,12}$/,
        minLength: 6,
        maxLength: 12,
        description: '6-12 digit numeric UID'
    },
    bitget: {
        pattern: /^\d{7,10}$/,
        minLength: 7,
        maxLength: 10,
        description: '7-10 digit numeric UID'
    },
    mexc: {
        pattern: /^[A-Za-z0-9]{8,16}$/,
        minLength: 8,
        maxLength: 16,
        description: '8-16 character alphanumeric UID'
    },
    kucoin: {
        pattern: /^[A-Za-z0-9]{24}$/,
        minLength: 24,
        maxLength: 24,
        description: '24 character alphanumeric UID'
    },
    bingx: {
        pattern: /^\d{8,12}$/,
        minLength: 8,
        maxLength: 12,
        description: '8-12 digit numeric UID'
    }
}

// Default pattern for unknown exchanges
const DEFAULT_PATTERN = {
    pattern: /^[A-Za-z0-9]{6,30}$/,
    minLength: 6,
    maxLength: 30,
    description: '6-30 character alphanumeric UID'
}

interface VerificationResult {
    isValid: boolean
    status: 'verified' | 'invalid_format' | 'pending_manual_review'
    message: string
    details?: {
        expected: string
        received: string
        length: number
    }
}

function validateUidFormat(exchangeSlug: string, uid: string): VerificationResult {
    const pattern = UID_PATTERNS[exchangeSlug.toLowerCase()] || DEFAULT_PATTERN
    const trimmedUid = uid.trim()

    // Check length
    if (trimmedUid.length < pattern.minLength || trimmedUid.length > pattern.maxLength) {
        return {
            isValid: false,
            status: 'invalid_format',
            message: `UID length must be between ${pattern.minLength} and ${pattern.maxLength} characters`,
            details: {
                expected: pattern.description,
                received: trimmedUid,
                length: trimmedUid.length
            }
        }
    }

    // Check pattern
    if (!pattern.pattern.test(trimmedUid)) {
        return {
            isValid: false,
            status: 'invalid_format',
            message: `Invalid UID format. Expected: ${pattern.description}`,
            details: {
                expected: pattern.description,
                received: trimmedUid,
                length: trimmedUid.length
            }
        }
    }

    // UID format is valid - mark as verified (in production, you might want manual review)
    return {
        isValid: true,
        status: 'verified',
        message: 'UID format validated successfully'
    }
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

        const { connection_id, exchange_slug, uid } = await req.json()

        // Validate required fields
        if (!connection_id && !exchange_slug) {
            return new Response(
                JSON.stringify({ error: 'Either connection_id or exchange_slug is required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Use service role for database operations
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        })

        // Find the connection
        let connection
        if (connection_id) {
            const { data: conn, error: connError } = await adminSupabase
                .from('exchange_connections')
                .select('*')
                .eq('id', connection_id)
                .eq('user_id', user.id)
                .single()

            if (connError || !conn) {
                return new Response(
                    JSON.stringify({ error: 'Connection not found' }),
                    { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }
            connection = conn
        } else {
            const { data: conn, error: connError } = await adminSupabase
                .from('exchange_connections')
                .select('*')
                .eq('exchange_slug', exchange_slug)
                .eq('user_id', user.id)
                .single()

            if (connError || !conn) {
                return new Response(
                    JSON.stringify({ error: 'Connection not found for this exchange' }),
                    { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }
            connection = conn
        }

        // Use provided UID or existing one
        const uidToVerify = uid || connection.exchange_uid

        if (!uidToVerify) {
            return new Response(
                JSON.stringify({ error: 'No UID to verify' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Validate UID format
        const verification = validateUidFormat(connection.exchange_slug, uidToVerify)

        // Update connection with new UID if provided
        const updateData: Record<string, unknown> = {
            verification_status: verification.status,
            verified_at: verification.isValid ? new Date().toISOString() : null,
            updated_at: new Date().toISOString()
        }

        if (uid && uid !== connection.exchange_uid) {
            updateData.exchange_uid = uid.trim()
        }

        if (verification.isValid) {
            updateData.status = 'active'
        }

        const { data: updated, error: updateError } = await adminSupabase
            .from('exchange_connections')
            .update(updateData)
            .eq('id', connection.id)
            .select()
            .single()

        if (updateError) {
            return new Response(
                JSON.stringify({ error: updateError.message }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        return new Response(
            JSON.stringify({
                success: verification.isValid,
                verification: {
                    isValid: verification.isValid,
                    status: verification.status,
                    message: verification.message,
                    details: verification.details
                },
                connection: {
                    id: updated.id,
                    exchange_slug: updated.exchange_slug,
                    exchange_uid: updated.exchange_uid,
                    status: updated.status,
                    verification_status: updated.verification_status,
                    verified_at: updated.verified_at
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
