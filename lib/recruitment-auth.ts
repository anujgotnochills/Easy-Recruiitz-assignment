import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { adminPassword, isRecruitmentDemo } from './recruitment-config';

const cookieName = 'er-recruitment-session';
const lifetime = 8 * 60 * 60;

function sign(password: string, expiry: string) {
  return createHmac('sha256', password).update('recruitment-session:' + expiry).digest('hex');
}

export async function isRecruitmentAdmin() {
  if (isRecruitmentDemo()) return true;
  const password = adminPassword();
  if (!password) return false;
  const cookie = (await cookies()).get(cookieName)?.value ?? '';
  const match = /^(\d{10})\.([a-f0-9]{64})$/.exec(cookie);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(Buffer.from(match[2], 'hex'), Buffer.from(sign(password, match[1]), 'hex'));
}

export async function startRecruitmentSession(attempt: string) {
  const password = adminPassword();
  const digest = (text: string) => createHash('sha256').update(text).digest();
  if (!password || !timingSafeEqual(digest(attempt), digest(password))) return false;
  const expiry = String(Math.floor(Date.now() / 1000) + lifetime);
  (await cookies()).set(cookieName, expiry + '.' + sign(password, expiry), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/admin', maxAge: lifetime,
  });
  return true;
}

export async function endRecruitmentSession() {
  (await cookies()).set(cookieName, '', { path: '/admin', maxAge: 0 });
}
