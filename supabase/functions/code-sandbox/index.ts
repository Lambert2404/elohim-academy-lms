// Supabase Edge Function template for isolated Multi-Language Code Execution Sandbox.
// Never simulate or fake compilation output: forwards validated requests to SANDBOX_RUNNER_URL
// (e.g., an isolated Docker/Firecracker Piston or Judge0 instance) or returns 503 AWAITING_EXECUTION_SANDBOX.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

interface ExecuteBody {
  language: 'python' | 'java' | 'c' | 'cpp' | 'javascript' | 'php';
  sourceCode: string;
  stdin?: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  const runnerUrl = Deno.env.get('SANDBOX_RUNNER_URL');
  const runnerApiKey = Deno.env.get('SANDBOX_RUNNER_API_KEY') || '';

  if (!runnerUrl) {
    return new Response(
      JSON.stringify({
        status: 'AWAITING_EXECUTION_SANDBOX',
        error: 'Execution sandbox backend (SANDBOX_RUNNER_URL) is not configured.'
      }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const payload = (await req.json()) as ExecuteBody;
    if (!payload?.language || typeof payload?.sourceCode !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing language or sourceCode' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const upstreamRes = await fetch(runnerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(runnerApiKey ? { 'X-Sandbox-Key': runnerApiKey } : {})
      },
      body: JSON.stringify({
        language: payload.language,
        sourceCode: payload.sourceCode,
        stdin: payload.stdin || ''
      })
    });

    const data = await upstreamRes.json().catch(() => ({}));
    return new Response(
      JSON.stringify({
        stdout: String(data.stdout ?? ''),
        stderr: String(data.stderr ?? ''),
        exitCode: typeof data.exitCode === 'number' ? data.exitCode : (upstreamRes.ok ? 0 : 1)
      }),
      {
        status: upstreamRes.ok ? 200 : 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Sandbox communication failure',
        exitCode: 1
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
