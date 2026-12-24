import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import dotenv from 'dotenv';
import { getOtpRecord, upsertOtpRecord, deleteOtpRecord } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_FILE_PATH = path.resolve(__dirname, '..', '.env');

const externalEnvKeys = new Set(
  Object.entries(process.env)
    .filter(([, v]) => typeof v === 'string' && v.trim().length > 0)
    .map(([k]) => k)
);

function reloadEnvIfPresent() {
  try {
    if (!fs.existsSync(ENV_FILE_PATH)) return;
    const parsed = dotenv.parse(fs.readFileSync(ENV_FILE_PATH, 'utf8'));
    for (const [k, v] of Object.entries(parsed)) {
      if (externalEnvKeys.has(k)) continue;
      if (typeof v === 'string' && v.trim()) {
        process.env[k] = v;
      } else {
        delete process.env[k];
      }
    }
  } catch {
    // Ignore read errors
  }
}

export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const RESEND_COOLDOWN_MS = 60 * 1000; // 60-second resend cooldown
export const REQUEST_WINDOW_MS = 15 * 60 * 1000; // 15-minute rate-limit window
export const MAX_REQUESTS_PER_WINDOW = 5;
export const MAX_ATTEMPTS = 5;

const resendVerifyCache = new Map();
const RESEND_CACHE_TTL_MS = 30 * 1000;

export function normalizeTarget(target, targetType) {
  const raw = String(target || '').trim();
  if (targetType === 'phone') {
    const digits = raw.replace(/\D/g, '');
    return digits.length > 10 ? digits.slice(-10) : digits;
  }
  return raw.toLowerCase();
}

export function isValidTarget(normalized, targetType) {
  if (targetType === 'phone') {
    return /^\d{10}$/.test(normalized);
  }
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(
    normalized
  );
}

function parseSenderFrom(rawFrom) {
  const trimmed = String(rawFrom || '').trim();
  if (!trimmed) return { displayFrom: '', email: '', domain: '' };
  const angleMatch = trimmed.match(/<([^<>]+)>/);
  const email = (angleMatch ? angleMatch[1] : trimmed).trim().toLowerCase();
  if (!isValidTarget(email, 'email')) {
    return { displayFrom: trimmed, email: '', domain: '' };
  }
  const domain = email.split('@')[1] || '';
  return {
    displayFrom: trimmed.includes('<') ? trimmed : `MedIT <${email}>`,
    email,
    domain,
  };
}

function hashOtp(key, code) {
  return crypto
    .createHash('sha256')
    .update(`${key}:${code}:${process.env.JWT_SECRET || 'medit_otp_salt'}`)
    .digest('hex');
}

function createServiceError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function getOtpProviderStatus() {
  reloadEnvIfPresent();
  const resendApiKey = process.env.RESEND_API_KEY?.trim() || '';
  const emailFromRaw =
    process.env.EMAIL_FROM?.trim() ||
    process.env.RESEND_FROM?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    '';
  const parsedFrom = parseSenderFrom(emailFromRaw);

  const resendKeyPresent = Boolean(resendApiKey);
  const smtpConfigured = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
  const gmailConfigured = Boolean(
    process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim()
  );

  const emailProvider = resendKeyPresent
    ? 'resend'
    : smtpConfigured
    ? 'smtp'
    : gmailConfigured
    ? 'gmail'
    : null;

  const senderConfigured =
    emailProvider === 'resend'
      ? Boolean(parsedFrom.email)
      : Boolean(
          parsedFrom.email ||
            process.env.SMTP_USER?.trim() ||
            process.env.GMAIL_USER?.trim()
        );

  const emailConfigured =
    emailProvider === 'resend'
      ? Boolean(resendKeyPresent && parsedFrom.email)
      : Boolean(emailProvider);

  const twilioConfigured = Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_PHONE_NUMBER?.trim()
  );
  const fast2smsConfigured = Boolean(process.env.FAST2SMS_API_KEY?.trim());

  return {
    emailConfigured,
    emailProvider,
    resendKeyPresent,
    senderConfigured,
    senderEmail: parsedFrom.email || null,
    senderDomain: parsedFrom.domain || null,
    smsConfigured: twilioConfigured || fast2smsConfigured,
    smsProvider: twilioConfigured ? 'twilio' : fast2smsConfigured ? 'fast2sms' : null,
    twilioConfigured,
    fast2smsConfigured,
  };
}

export async function verifyResendSender({ forceRefresh = false } = {}) {
  reloadEnvIfPresent();
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const rawFrom =
    process.env.EMAIL_FROM?.trim() ||
    process.env.RESEND_FROM?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    '';

  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      senderConfigured: false,
      senderVerified: false,
      domainStatus: 'missing_api_key',
      error: 'RESEND_API_KEY is not set in backend .env.',
    };
  }

  const parsedFrom = parseSenderFrom(rawFrom);
  if (!parsedFrom.email) {
    return {
      ok: false,
      configured: false,
      senderConfigured: false,
      senderVerified: false,
      domainStatus: 'missing_sender',
      error:
        'EMAIL_FROM is missing or invalid in backend .env. Set EMAIL_FROM=MedIT <no-reply@yourdomain.com>.',
    };
  }

  if (parsedFrom.domain === 'resend.dev') {
    const allowSandbox = process.env.RESEND_ALLOW_SANDBOX_SENDER === 'true';
    return {
      ok: allowSandbox,
      configured: true,
      senderConfigured: true,
      senderEmail: parsedFrom.email,
      senderDomain: parsedFrom.domain,
      senderVerified: false,
      domainStatus: 'sandbox_only',
      error: allowSandbox
        ? null
        : 'EMAIL_FROM uses resend.dev, which only delivers to your own Resend account email. Verify a custom domain in Resend and set EMAIL_FROM=MedIT <no-reply@yourdomain.com> to send OTPs to all customer emails.',
    };
  }

  const cacheKey = `${crypto.createHash('sha256').update(apiKey).digest('hex').slice(0, 12)}:${parsedFrom.domain}`;
  const cached = resendVerifyCache.get(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.checkedAt < RESEND_CACHE_TTL_MS) {
    return cached.result;
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.domains.list();

    if (error) {
      const result = {
        ok: false,
        configured: false,
        senderConfigured: true,
        senderEmail: parsedFrom.email,
        senderDomain: parsedFrom.domain,
        senderVerified: false,
        domainStatus: 'api_error',
        error: error.message || 'Resend API key authentication failed.',
      };
      return result;
    }

    const domains = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    const matchedDomain = domains.find(
      (d) => String(d.name || '').toLowerCase() === parsedFrom.domain
    );

    if (!matchedDomain) {
      const result = {
        ok: false,
        configured: true,
        senderConfigured: true,
        senderEmail: parsedFrom.email,
        senderDomain: parsedFrom.domain,
        senderVerified: false,
        domainStatus: 'not_found',
        error: `Sender domain "${parsedFrom.domain}" is not added in your Resend account. Add and verify it in Resend -> Domains.`,
      };
      resendVerifyCache.set(cacheKey, { checkedAt: Date.now(), result });
      return result;
    }

    const isVerified =
      matchedDomain.status === 'verified' &&
      matchedDomain.capabilities?.sending !== 'disabled';

    const result = {
      ok: isVerified,
      configured: true,
      senderConfigured: true,
      senderEmail: parsedFrom.email,
      senderDomain: parsedFrom.domain,
      senderVerified: isVerified,
      domainStatus: matchedDomain.status || 'unknown',
      error: isVerified
        ? null
        : `Sender domain "${parsedFrom.domain}" status in Resend is "${matchedDomain.status}". Complete DNS verification in Resend -> Domains before sending to customers.`,
    };
    resendVerifyCache.set(cacheKey, { checkedAt: Date.now(), result });
    return result;
  } catch (err) {
    return {
      ok: false,
      configured: true,
      senderConfigured: true,
      senderEmail: parsedFrom.email,
      senderDomain: parsedFrom.domain,
      senderVerified: false,
      domainStatus: 'unreachable',
      error: `Could not verify Resend sender domain: ${err.message}`,
    };
  }
}

export async function inspectEmailHealth({ forceRefresh = false } = {}) {
  const baseStatus = getOtpProviderStatus();

  if (baseStatus.emailProvider === 'resend') {
    const resendCheck = await verifyResendSender({ forceRefresh });
    return {
      configured: Boolean(resendCheck.ok),
      provider: 'resend',
      apiKeyConfigured: true,
      senderConfigured: resendCheck.senderConfigured,
      senderEmail: resendCheck.senderEmail || baseStatus.senderEmail,
      senderDomain: resendCheck.senderDomain || baseStatus.senderDomain,
      senderVerified: resendCheck.senderVerified,
      domainStatus: resendCheck.domainStatus,
      message: resendCheck.ok
        ? `Resend configured and sender domain "${resendCheck.senderDomain}" is verified.`
        : resendCheck.error,
    };
  }

  if (baseStatus.emailProvider === 'smtp' || baseStatus.emailProvider === 'gmail') {
    return {
      configured: true,
      provider: baseStatus.emailProvider,
      apiKeyConfigured: false,
      senderConfigured: baseStatus.senderConfigured,
      senderEmail:
        baseStatus.senderEmail ||
        process.env.SMTP_USER?.trim() ||
        process.env.GMAIL_USER?.trim() ||
        null,
      senderDomain: null,
      senderVerified: true,
      domainStatus: 'smtp_configured',
      message: `Email configured via ${baseStatus.emailProvider.toUpperCase()} SMTP.`,
    };
  }

  return {
    configured: false,
    provider: null,
    apiKeyConfigured: false,
    senderConfigured: false,
    senderEmail: null,
    senderDomain: null,
    senderVerified: false,
    domainStatus: 'unconfigured',
    message:
      'Email provider not configured. Set RESEND_API_KEY and EMAIL_FROM in backend .env.',
  };
}

async function sendEmailOtp(toEmail, code, purpose) {
  const status = getOtpProviderStatus();
  if (!status.emailProvider) {
    throw createServiceError(
      'Email verification service is not configured. Set RESEND_API_KEY and EMAIL_FROM in backend .env.',
      503
    );
  }

  const actionLabel =
    purpose === 'signup'
      ? 'complete your account registration'
      : purpose === 'reset'
      ? 'reset your password'
      : purpose === 'verify'
      ? 'verify your email address'
      : 'sign in to your account';

  const subject = `${code} is your MedIT verification code`;
  const text = `Your 6-digit MedIT OTP to ${actionLabel} is ${code}. This code expires in 5 minutes. Never share your OTP with anyone.`;
  const html = `
    <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #d4efe2; border-radius: 16px; background: #f8fcfa;">
      <h2 style="color: #087C50; margin: 0 0 8px;">MedIT Email Verification</h2>
      <p style="color: #183D30; font-size: 14px; line-height: 1.6;">
        Use the following 6-digit verification code to ${actionLabel}:
      </p>
      <div style="margin: 20px 0; padding: 16px; background: #ffffff; border: 1px dashed #087C50; border-radius: 12px; text-align: center; font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #087C50;">
        ${code}
      </div>
      <p style="color: #4B6B5F; font-size: 12px; line-height: 1.5;">
        This code is valid for <strong>5 minutes</strong> and can only be used once. If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  // Primary Provider: Resend SDK
  if (status.emailProvider === 'resend') {
    const senderCheck = await verifyResendSender();
    if (!senderCheck.ok) {
      throw createServiceError(senderCheck.error, 503);
    }

    const rawFrom =
      process.env.EMAIL_FROM?.trim() ||
      process.env.RESEND_FROM?.trim() ||
      process.env.SMTP_FROM?.trim();
    const { displayFrom } = parseSenderFrom(rawFrom);

    const resend = new Resend(process.env.RESEND_API_KEY.trim());
    let data;
    let error;
    try {
      const result = await resend.emails.send({
        from: displayFrom,
        to: [toEmail],
        subject,
        html,
        text,
      });
      data = result?.data;
      error = result?.error;
    } catch (sdkErr) {
      throw createServiceError(
        `Email service network error: ${sdkErr.message}`,
        502
      );
    }

    if (error || !data?.id) {
      const statusCode =
        error?.statusCode === 401 || error?.statusCode === 403
          ? 502
          : error?.statusCode === 429
          ? 429
          : 502;
      throw createServiceError(
        error?.message || 'Resend did not accept the verification email.',
        statusCode
      );
    }

    return { delivered: true, provider: 'resend', messageId: data.id };
  }

  // Fallback Provider: Custom SMTP or Gmail SMTP
  let transporter;
  let fromAddress;

  if (status.emailProvider === 'smtp') {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST.trim(),
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER.trim(),
        pass: process.env.SMTP_PASS.trim(),
      },
      tls:
        process.env.SMTP_ALLOW_SELF_SIGNED === 'true'
          ? { rejectUnauthorized: false }
          : undefined,
    });
    fromAddress =
      process.env.EMAIL_FROM?.trim() ||
      process.env.SMTP_FROM?.trim() ||
      process.env.SMTP_USER.trim();
  } else {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER.trim(),
        pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, ''),
      },
    });
    fromAddress =
      process.env.EMAIL_FROM?.trim() ||
      process.env.SMTP_FROM?.trim() ||
      process.env.GMAIL_USER.trim();
  }

  let info;
  try {
    info = await transporter.sendMail({
      from: fromAddress.includes('<') ? fromAddress : `"MedIT" <${fromAddress}>`,
      to: toEmail,
      subject,
      text,
      html,
    });
  } catch (smtpErr) {
    throw createServiceError(
      `Failed to send verification email: ${smtpErr.message}`,
      502
    );
  }

  const accepted = Array.isArray(info?.accepted)
    ? info.accepted.map((a) => String(a).toLowerCase())
    : [];
  if (!accepted.includes(toEmail.toLowerCase()) && accepted.length === 0) {
    throw createServiceError(
      'Email provider did not confirm acceptance for this recipient address.',
      502
    );
  }

  return {
    delivered: true,
    provider: status.emailProvider,
    messageId: info.messageId,
  };
}

async function sendSmsOtp(phone10, code) {
  const { twilioConfigured, fast2smsConfigured } = getOtpProviderStatus();

  if (!twilioConfigured && !fast2smsConfigured) {
    throw createServiceError(
      'SMS provider is not configured. Set TWILIO_* or FAST2SMS_API_KEY in .env.',
      503
    );
  }

  if (twilioConfigured) {
    const sid = process.env.TWILIO_ACCOUNT_SID.trim();
    const token = process.env.TWILIO_AUTH_TOKEN.trim();
    const from = process.env.TWILIO_PHONE_NUMBER.trim();
    const to = `+91${phone10}`;

    const body = new URLSearchParams({
      To: to,
      From: from,
      Body: `Your MedIT verification OTP is ${code}. Valid for 5 minutes. Do not share it with anyone.`,
    });

    const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data?.sid) {
      throw createServiceError(data.message || 'Twilio SMS delivery failed.', 502);
    }
    return { delivered: true, provider: 'twilio', messageId: data.sid };
  }

  const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: process.env.FAST2SMS_API_KEY.trim(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      route: 'q',
      message: `Your MedIT verification OTP is ${code}. Valid for 5 minutes.`,
      language: 'english',
      numbers: phone10,
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data?.return === false) {
    throw createServiceError(data?.message || 'Fast2SMS delivery failed.', 502);
  }
  return { delivered: true, provider: 'fast2sms' };
}

export async function issueOtp({ target, targetType, purpose = 'login' }) {
  reloadEnvIfPresent();
  const normalized = normalizeTarget(target, targetType);
  if (!isValidTarget(normalized, targetType)) {
    throw createServiceError(
      targetType === 'phone'
        ? 'Enter a valid 10-digit mobile number.'
        : 'Enter a valid email address.',
      400
    );
  }

  const key = `${purpose}:${targetType}:${normalized}`;
  const existing = await getOtpRecord(key);
  const now = Date.now();

  if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
    const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
    throw createServiceError(
      `Please wait ${waitSec} seconds before requesting another OTP.`,
      429
    );
  }

  const recentRequests = (existing?.requestTimestamps || []).filter(
    (ts) => now - ts < REQUEST_WINDOW_MS
  );
  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    throw createServiceError(
      'Too many OTP requests for this address. Please try again in 15 minutes.',
      429
    );
  }

  const code = String(crypto.randomInt(100000, 1000000));

  let delivery;
  if (targetType === 'email') {
    delivery = await sendEmailOtp(normalized, code, purpose);
  } else {
    delivery = await sendSmsOtp(normalized, code);
  }

  if (!delivery?.delivered) {
    throw createServiceError('OTP delivery was not confirmed by provider.', 502);
  }

  await upsertOtpRecord(key, {
    hash: hashOtp(key, code),
    expiresAt: now + OTP_TTL_MS,
    lastSentAt: now,
    attempts: 0,
    requestTimestamps: [...recentRequests, now],
  });

  return {
    normalized,
    targetType,
    purpose,
    deliveredViaProvider: true,
    provider: delivery.provider,
    cooldownSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000),
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
  };
}

export async function verifyOtpCode({ target, targetType, purpose = 'login', otp }) {
  const normalized = normalizeTarget(target, targetType);
  const key = `${purpose}:${targetType}:${normalized}`;
  const record = await getOtpRecord(key);

  if (!record || !record.hash) {
    return {
      ok: false,
      error: 'No active verification code found, or this OTP has already been used.',
    };
  }

  if (Date.now() > record.expiresAt) {
    await deleteOtpRecord(key);
    return {
      ok: false,
      error: 'This OTP has expired after 5 minutes. Please request a new code.',
    };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    await deleteOtpRecord(key);
    return {
      ok: false,
      error: 'Too many incorrect attempts. This OTP has been invalidated; please request a new one.',
    };
  }

  const cleanCode = String(otp || '').trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: 'Please enter a valid 6-digit numeric OTP.' };
  }

  const expectedHash = hashOtp(key, cleanCode);
  const a = Buffer.from(expectedHash, 'hex');
  const b = Buffer.from(record.hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    const nextAttempts = record.attempts + 1;
    if (nextAttempts >= MAX_ATTEMPTS) {
      await deleteOtpRecord(key);
      return {
        ok: false,
        error: 'Too many incorrect attempts. This OTP has been invalidated; please request a new one.',
      };
    }
    await upsertOtpRecord(key, { ...record, attempts: nextAttempts });
    return {
      ok: false,
      error: `Invalid OTP. ${MAX_ATTEMPTS - nextAttempts} attempt(s) remaining.`,
    };
  }

  await deleteOtpRecord(key);
  return { ok: true, normalized };
}
