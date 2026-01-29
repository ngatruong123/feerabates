// FeeBack Email Service using Resend
// Install: npm install resend

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'FeeBack <noreply@feeback.io>';

// ===== EMAIL TEMPLATES =====

function getWithdrawalApprovedTemplate(data: {
    userName: string;
    amount: number;
    walletAddress: string;
}): { subject: string; html: string } {
    return {
        subject: '✅ Withdrawal Approved - FeeBack',
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #000; color: #fff; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #111; border-radius: 12px; padding: 32px; }
        .logo { color: #a3e635; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
        .title { font-size: 20px; margin-bottom: 16px; }
        .amount { color: #a3e635; font-size: 32px; font-weight: bold; margin: 16px 0; }
        .info { background: #1a1a1a; padding: 16px; border-radius: 8px; margin: 16px 0; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #333; }
        .info-row:last-child { border-bottom: none; }
        .label { color: #888; }
        .value { color: #fff; }
        .footer { margin-top: 24px; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">FeeBack</div>
        <div class="title">Hi ${data.userName},</div>
        <p>Great news! Your withdrawal request has been approved.</p>
        <div class="amount">$${data.amount.toFixed(2)} USDT</div>
        <div class="info">
            <div class="info-row">
                <span class="label">Status</span>
                <span class="value" style="color: #10b981;">✅ Approved</span>
            </div>
            <div class="info-row">
                <span class="label">Amount</span>
                <span class="value">$${data.amount.toFixed(2)} USDT</span>
            </div>
            <div class="info-row">
                <span class="label">Wallet</span>
                <span class="value">${data.walletAddress.slice(0, 8)}...${data.walletAddress.slice(-8)}</span>
            </div>
        </div>
        <p>Your funds will be transferred shortly. You'll receive another email once the transfer is complete.</p>
        <div class="footer">
            © 2026 FeeBack. All rights reserved.
        </div>
    </div>
</body>
</html>
        `
    };
}

function getWithdrawalRejectedTemplate(data: {
    userName: string;
    amount: number;
    reason: string;
}): { subject: string; html: string } {
    return {
        subject: '❌ Withdrawal Rejected - FeeBack',
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #000; color: #fff; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #111; border-radius: 12px; padding: 32px; }
        .logo { color: #a3e635; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
        .title { font-size: 20px; margin-bottom: 16px; }
        .amount { color: #ef4444; font-size: 32px; font-weight: bold; margin: 16px 0; }
        .info { background: #1a1a1a; padding: 16px; border-radius: 8px; margin: 16px 0; }
        .reason { background: #2d1f1f; border: 1px solid #ef4444; padding: 16px; border-radius: 8px; margin: 16px 0; }
        .footer { margin-top: 24px; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">FeeBack</div>
        <div class="title">Hi ${data.userName},</div>
        <p>Unfortunately, your withdrawal request has been rejected.</p>
        <div class="amount">$${data.amount.toFixed(2)} USDT</div>
        <div class="reason">
            <strong>Reason:</strong><br>
            ${data.reason}
        </div>
        <p>Your funds have been returned to your available balance. If you have questions, please contact our support team.</p>
        <div class="footer">
            © 2026 FeeBack. All rights reserved.
        </div>
    </div>
</body>
</html>
        `
    };
}

function getWithdrawalTransferredTemplate(data: {
    userName: string;
    amount: number;
    walletAddress: string;
    txHash: string;
}): { subject: string; html: string } {
    return {
        subject: '💸 Withdrawal Transferred - FeeBack',
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #000; color: #fff; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #111; border-radius: 12px; padding: 32px; }
        .logo { color: #a3e635; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
        .title { font-size: 20px; margin-bottom: 16px; }
        .amount { color: #a3e635; font-size: 32px; font-weight: bold; margin: 16px 0; }
        .info { background: #1a1a1a; padding: 16px; border-radius: 8px; margin: 16px 0; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #333; }
        .info-row:last-child { border-bottom: none; }
        .label { color: #888; }
        .value { color: #fff; word-break: break-all; }
        .button { display: inline-block; background: #a3e635; color: #000; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px; }
        .footer { margin-top: 24px; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">FeeBack</div>
        <div class="title">Hi ${data.userName},</div>
        <p>Your withdrawal has been successfully transferred! 🎉</p>
        <div class="amount">$${data.amount.toFixed(2)} USDT</div>
        <div class="info">
            <div class="info-row">
                <span class="label">Status</span>
                <span class="value" style="color: #a3e635;">💸 Transferred</span>
            </div>
            <div class="info-row">
                <span class="label">Wallet</span>
                <span class="value">${data.walletAddress.slice(0, 8)}...${data.walletAddress.slice(-8)}</span>
            </div>
            <div class="info-row">
                <span class="label">TX Hash</span>
                <span class="value">${data.txHash}</span>
            </div>
        </div>
        <a href="https://tronscan.org/#/transaction/${data.txHash}" class="button">View Transaction →</a>
        <div class="footer">
            © 2026 FeeBack. All rights reserved.
        </div>
    </div>
</body>
</html>
        `
    };
}

function getRebateReceivedTemplate(data: {
    userName: string;
    amount: number;
    exchangeName: string;
}): { subject: string; html: string } {
    return {
        subject: `🎉 Rebate Received: $${data.amount.toFixed(2)} - FeeBack`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #000; color: #fff; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #111; border-radius: 12px; padding: 32px; }
        .logo { color: #a3e635; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
        .title { font-size: 20px; margin-bottom: 16px; }
        .amount { color: #a3e635; font-size: 32px; font-weight: bold; margin: 16px 0; }
        .exchange { background: linear-gradient(135deg, #a3e635 0%, #22d3ee 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: bold; }
        .button { display: inline-block; background: #a3e635; color: #000; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px; }
        .footer { margin-top: 24px; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">FeeBack</div>
        <div class="title">Hi ${data.userName},</div>
        <p>Great news! You've earned a new rebate from <span class="exchange">${data.exchangeName}</span>.</p>
        <div class="amount">+$${data.amount.toFixed(2)} USDT</div>
        <p>This amount has been added to your available balance.</p>
        <a href="https://feeback.io/dashboard" class="button">View Dashboard →</a>
        <div class="footer">
            © 2026 FeeBack. All rights reserved.
        </div>
    </div>
</body>
</html>
        `
    };
}

function getReferralSignupTemplate(data: {
    userName: string;
    referralName: string;
}): { subject: string; html: string } {
    return {
        subject: `🎊 New Referral Signup! - FeeBack`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #000; color: #fff; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #111; border-radius: 12px; padding: 32px; }
        .logo { color: #a3e635; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
        .title { font-size: 20px; margin-bottom: 16px; }
        .highlight { color: #a3e635; font-weight: bold; }
        .info { background: #1a1a1a; padding: 16px; border-radius: 8px; margin: 16px 0; }
        .button { display: inline-block; background: #a3e635; color: #000; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px; }
        .footer { margin-top: 24px; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">FeeBack</div>
        <div class="title">Hi ${data.userName},</div>
        <p>Congratulations! 🎉 Someone just signed up using your referral link.</p>
        <div class="info">
            <strong>New Referral:</strong> <span class="highlight">${data.referralName}</span>
        </div>
        <p>You'll earn <span class="highlight">20% commission</span> from their rebates. Keep sharing your link to earn more!</p>
        <a href="https://feeback.io/dashboard/referrals" class="button">View Referrals →</a>
        <div class="footer">
            © 2026 FeeBack. All rights reserved.
        </div>
    </div>
</body>
</html>
        `
    };
}

// ===== EMAIL SEND FUNCTIONS =====

export async function sendWithdrawalApproved(
    email: string,
    data: { userName: string; amount: number; walletAddress: string }
) {
    const template = getWithdrawalApprovedTemplate(data);
    return resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: template.subject,
        html: template.html,
    });
}

export async function sendWithdrawalRejected(
    email: string,
    data: { userName: string; amount: number; reason: string }
) {
    const template = getWithdrawalRejectedTemplate(data);
    return resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: template.subject,
        html: template.html,
    });
}

export async function sendWithdrawalTransferred(
    email: string,
    data: { userName: string; amount: number; walletAddress: string; txHash: string }
) {
    const template = getWithdrawalTransferredTemplate(data);
    return resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: template.subject,
        html: template.html,
    });
}

export async function sendRebateReceived(
    email: string,
    data: { userName: string; amount: number; exchangeName: string }
) {
    const template = getRebateReceivedTemplate(data);
    return resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: template.subject,
        html: template.html,
    });
}

export async function sendReferralSignup(
    email: string,
    data: { userName: string; referralName: string }
) {
    const template = getReferralSignupTemplate(data);
    return resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: template.subject,
        html: template.html,
    });
}
