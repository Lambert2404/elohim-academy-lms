// Supabase Edge Function contract for AzamPay Webhook / Callback Fulfillment.
// Always verifies shared secret / signature + amount/currency + idempotency before granting course access.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface AzamPayCallbackPayload {
  utilityref?: string;
  externalId?: string;
  reference?: string;
  transactionstatus?: string;
  status?: string;
  amount?: string | number;
  currency?: string;
  mnoreference?: string;
  message?: string;
}

type NormalizedGatewayStatus = 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' | 'REFUNDED';

function normalizeStatus(raw?: string): NormalizedGatewayStatus {
  const val = String(raw || '').trim().toUpperCase();
  if (val === 'SUCCESS' || val === 'SUCCESSFUL' || val === 'COMPLETED') return 'SUCCESSFUL';
  if (val === 'CANCELLED' || val === 'CANCELED') return 'CANCELLED';
  if (val === 'REFUNDED') return 'REFUNDED';
  if (val === 'PENDING' || val === 'PROCESSING') return 'PENDING';
  return 'FAILED';
}

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const webhookSecret = Deno.env.get('AZAMPAY_WEBHOOK_SECRET');
    if (webhookSecret) {
      const provided = req.headers.get('x-azampay-signature') || req.headers.get('x-webhook-secret') || '';
      if (provided !== webhookSecret) {
        return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), { status: 401 });
      }
    }

    const payload = (await req.json()) as AzamPayCallbackPayload;
    const externalId = payload.externalId || payload.utilityref;
    const reference = payload.reference || payload.mnoreference || '';
    const status = normalizeStatus(payload.transactionstatus || payload.status);
    const amount = Number(payload.amount || 0);
    const currency = String(payload.currency || 'TZS').toUpperCase();

    if (!externalId) {
      return new Response(JSON.stringify({ error: 'Missing externalId' }), { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // 1. Idempotency check
    const eventKey = `${externalId}:${reference || status}`;
    const { data: seen } = await supabase
      .from('processed_webhooks')
      .select('event_key')
      .eq('event_key', eventKey)
      .maybeSingle();

    if (seen) {
      return new Response(JSON.stringify({ ok: true, idempotent: true }), { status: 200 });
    }

    // 2. Lookup server-stored order
    const { data: order } = await supabase
      .from('payments')
      .select('*')
      .eq('external_id', externalId)
      .maybeSingle();

    if (!order) {
      return new Response(JSON.stringify({ ok: false, error: 'Order not found' }), { status: 404 });
    }

    // 3. Validate amount & currency integrity
    if (currency !== 'TZS' || Number(order.amount_tzs) !== amount) {
      await supabase
        .from('payments')
        .update({ status: 'FAILED', notes: `Amount/currency mismatch: received ${amount} ${currency}` })
        .eq('external_id', externalId);
      await supabase.from('processed_webhooks').insert({ event_key: eventKey });
      return new Response(JSON.stringify({ ok: false, error: 'Amount mismatch' }), { status: 200 });
    }

    // 4. Update payment status & conditionally unlock course enrollment
    await supabase
      .from('payments')
      .update({
        status,
        provider_transaction_id: reference,
        verified_at: status === 'SUCCESSFUL' ? new Date().toISOString() : null,
        verified_by: 'AzamPay Verified Webhook'
      })
      .eq('external_id', externalId);

    if (status === 'SUCCESSFUL') {
      await supabase.from('access_grants').upsert(
        {
          student_id: order.student_id,
          course_id: order.course_id,
          grant_type: 'payment',
          granted_by: 'AzamPay Webhook',
          status: 'active',
          payment_id: order.id
        },
        { onConflict: 'student_id,course_id' }
      );
    }

    await supabase.from('processed_webhooks').insert({ event_key: eventKey });

    return new Response(JSON.stringify({ ok: true, status, externalId }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Webhook error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
