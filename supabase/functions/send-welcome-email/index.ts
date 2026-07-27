// Deploy with: supabase functions deploy send-welcome-email
// Then wire it up as a Database Webhook: Database -> Webhooks -> New webhook
//   Table: auth.users, Event: INSERT, Type: HTTP Request -> this function's URL
//
// Requires a Resend account (resend.com, free tier works) and its API key
// set as a secret: supabase secrets set RESEND_API_KEY=your_key_here

import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';

serve(async (req) => {
  const payload = await req.json();
  const newUser = payload.record; // the newly inserted auth.users row

  const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

  const emailRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'Your Platform <onboarding@yourdomain.com>',
      to: newUser.email,
      subject: 'Welcome — your account is ready',
      html: `
        <h2>Welcome!</h2>
        <p>Your account has been created successfully.</p>
        <p>Every time you log in, you'll receive a one-time code by email to verify it's you.</p>
        <p>If you didn't create this account, please contact the site owner immediately.</p>
      `
    })
  });

  const result = await emailRes.json();
  return new Response(JSON.stringify(result), {
    headers: { 'Content-Type': 'application/json' }
  });
});
