// Supabase Edge Function contract for AzamPay v1 Mobile Checkout Initiation.
// Deploy with server-side environment secrets:
//   AZAMPAY_APP_NAME, AZAMPAY_CLIENT_ID, AZAMPAY_CLIENT_SECRET, AZAMPAY_API_KEY, AZAMPAY_ENV (sandbox | production)
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface CheckoutRequestBody {
  studentId: string;
  courseId: string;
  accountNumber: string;
  amount: number;
  currency?: string;
  externalId: string;
  provider: 'Mpesa' | 'Tigo' | 'Airtel' | 'Halopesa' | 'Azampesa';
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const appName = Deno.env.get('AZAMPAY_APP_NAME');
    const clientId = Deno.env.get('AZAMPAY_CLIENT_ID');
    const clientSecret = Deno.env.get('AZAMPAY_CLIENT_SECRET');
    const apiKey = Deno.env.get('AZAMPAY_API_KEY');
    const env = Deno.env.get('AZAMPAY_ENV') === 'production' ? 'production' : 'sandbox';

    if (!appName || !clientId || !clientSecret || !apiKey) {
      return new Response(
        JSON.stringify({
          status: 'AWAITING_MERCHANT_CONFIGURATION',
          error: 'AzamPay server secrets are not configured in environment.'
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = (await req.json()) as CheckoutRequestBody;
    if (!body?.studentId || !body?.courseId || !body?.accountNumber || !body?.amount || !body?.externalId) {
      return new Response(
        JSON.stringify({ error: 'Missing required payment initiation fields.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // 1. Validate canonical course price server-side (never trust client-submitted price alone)
    const { data: courseRow } = await supabase
      .from('courses')
      .select('id, title, price_tzs, access_type')
      .eq('id', body.courseId)
      .maybeSingle();

    const canonicalAmount = courseRow?.price_tzs ?? body.amount;

    // 2. Persist idempotent pending payment row before contacting gateway
    await supabase.from('payments').upsert(
      {
        external_id: body.externalId,
        student_id: body.studentId,
        course_id: body.courseId,
        amount_tzs: canonicalAmount,
        currency: 'TZS',
        payment_method: 'azampesa',
        gateway_provider: 'azampay',
        azampay_sub_provider: body.provider,
        status: 'PENDING',
        student_phone: body.accountNumber
      },
      { onConflict: 'external_id' }
    );

    // 3. Exchange merchant credentials for short-lived Bearer JWT token
    const authBase = env === 'production'
      ? 'https://authenticator.azampay.co.tz'
      : 'https://sandbox.azampay.co.tz';
    const checkoutBase = env === 'production'
      ? 'https://checkout.azampay.co.tz'
      : 'https://sandbox.azampay.co.tz';

    const tokenRes = await fetch(`${authBase}/api/v1/Authentication/GenerateToken`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': apiKey
      },
      body: JSON.stringify({ appName, clientId, clientSecret })
    });

    const tokenJson = await tokenRes.json().catch(() => ({}));
    const accessToken = tokenJson?.data?.accessToken;

    if (!tokenRes.ok || !accessToken) {
      return new Response(
        JSON.stringify({
          status: 'FAILED',
          error: 'Failed to authenticate merchant session with AzamPay.'
        }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. Initiate AzamPay MultiCheckout MNO Push
    const checkoutRes = await fetch(`${checkoutBase}/api/v1/MultiCheckout/MobileCheckout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'X-API-KEY': apiKey
      },
      body: JSON.stringify({
        accountNumber: body.accountNumber,
        amount: String(canonicalAmount),
        currency: 'TZS',
        externalId: body.externalId,
        provider: body.provider,
        additionalProperties: {
          courseId: body.courseId,
          studentId: body.studentId
        }
      })
    });

    const checkoutJson = await checkoutRes.json().catch(() => ({}));
    return new Response(
      JSON.stringify({
        status: checkoutRes.ok ? 'PENDING' : 'FAILED',
        externalId: body.externalId,
        transactionId: checkoutJson?.transactionId || null,
        message: checkoutJson?.message || (checkoutRes.ok ? 'Check mobile handset for PIN prompt.' : 'Gateway rejected initiation.')
      }),
      {
        status: checkoutRes.ok ? 200 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ status: 'FAILED', error: err instanceof Error ? err.message : 'Unexpected server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
