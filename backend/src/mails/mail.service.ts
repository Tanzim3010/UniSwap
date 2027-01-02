import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const brevoApiKey = process.env.BREVO_API_KEY?.trim();

    if (brevoApiKey) {
      await this.sendWithBrevo(brevoApiKey, email, token);
      return;
    }

    await this.sendWithSmtp(email, token);
  }

  private async sendWithBrevo(
    apiKey: string,
    email: string,
    token: string,
  ): Promise<void> {
    const senderEmail =
      process.env.BREVO_SENDER_EMAIL?.trim() ||
      process.env.MAILER_FROM?.trim();
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'UniSwap AIUB';

    if (!senderEmail) {
      throw new InternalServerErrorException(
        'Email service is not configured. Set BREVO_SENDER_EMAIL.',
      );
    }

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email }],
        subject: 'Verify your UniSwap email',
        textContent: `Your verification token is:\n\n${token}\n\nThis token expires in 15 minutes.`,
        htmlContent: `
          <div style="font-family: sans-serif; line-height: 1.6; color: #1a1d19;">
            <h2 style="margin-bottom: 8px;">Verify your UniSwap email</h2>
            <p>Copy and paste this verification token into UniSwap to activate your account:</p>
            <p style="font-family: monospace; font-size: 14px; background: #faf9f5; border: 1px solid #e4e2d8; padding: 12px; border-radius: 6px; word-break: break-all;">
              ${token}
            </p>
            <p style="font-size: 13px; color: #666;">This token expires in 15 minutes.</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => '');
      console.error('Brevo email error:', res.status, errorBody);
      throw new InternalServerErrorException(
        'Could not send verification email',
      );
    }
  }

  private async sendWithSmtp(email: string, token: string): Promise<void> {
    const host = process.env.MAILER_HOST?.trim();
    const port = Number(process.env.MAILER_PORT);
    const user = process.env.MAILER_USER?.trim();
    const password = process.env.MAILER_PASSWORD;
    const from = process.env.MAILER_FROM?.trim();
    const secureValue = process.env.MAILER_SECURE?.trim().toLowerCase();

    const missingSettings = [
      ['MAILER_HOST', host],
      ['MAILER_PORT', process.env.MAILER_PORT],
      ['MAILER_USER', user],
      ['MAILER_PASSWORD', password],
      ['MAILER_FROM', from],
    ]
      .filter(([, value]) => !value)
      .map(([name]) => name);

    if (
      missingSettings.length > 0 ||
      !Number.isInteger(port) ||
      port <= 0
    ) {
      const missing = missingSettings.length
        ? missingSettings.join(', ')
        : 'a valid MAILER_PORT';
      throw new InternalServerErrorException(
        `Email service is not configured. Set ${missing}.`,
      );
    }

    if (secureValue && secureValue !== 'true' && secureValue !== 'false') {
      throw new InternalServerErrorException(
        'MAILER_SECURE must be true or false.',
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: secureValue ? secureValue === 'true' : port === 465,
      auth: { user, pass: password },
    });

    try {
      await transporter.sendMail({
        from,
        to: email,
        subject: 'Verify your UniSwap email',
        text: `Your verification token is:\n\n${token}\n\nThis token expires in 15 minutes.`,
      });
    } catch (error) {
      console.error('Error sending verification email:', error);
      throw new InternalServerErrorException(
        'Could not send verification email',
      );
    }
  }
}