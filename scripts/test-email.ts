// Test script for email notifications
// Run: RESEND_API_KEY=... npx tsx scripts/test-email.ts

import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY;
if (!apiKey) {
    throw new Error('RESEND_API_KEY is required');
}

const resend = new Resend(apiKey);

async function testEmail() {
    console.log('🚀 Sending test email...\n');

    try {
        const { data, error } = await resend.emails.send({
            from: 'Trading Heist <onboarding@resend.dev>',
            to: ['delivered@resend.dev'],
            subject: '✅ Trading Heist Email Test',
            html: `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #000; color: #fff; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #111; border-radius: 12px; padding: 32px; }
        .logo { color: #a3e635; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
        .title { font-size: 20px; margin-bottom: 16px; }
        .amount { color: #a3e635; font-size: 32px; font-weight: bold; margin: 16px 0; }
        .footer { margin-top: 24px; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">Trading Heist</div>
        <div class="title">🎉 Email Test Successful!</div>
        <p>This is a test email from Trading Heist notification system.</p>
        <div class="amount">$100.00 USDT</div>
        <p>If you see this email, your Resend integration is working perfectly!</p>
        <div class="footer">
            © 2026 Trading Heist. All rights reserved.
        </div>
    </div>
</body>
</html>
            `,
        });

        if (error) {
            console.error('❌ Error:', error);
            return;
        }

        console.log('✅ Email sent successfully!');
        console.log('📧 Email ID:', data?.id);
        console.log('\n📌 Check Resend dashboard: https://resend.com/emails');
    } catch (err) {
        console.error('❌ Failed to send email:', err);
    }
}

testEmail();
