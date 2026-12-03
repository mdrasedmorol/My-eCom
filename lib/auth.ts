import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import db from './db';
import type { AdminUser } from './types';

const SESSION_SECRET = process.env.SESSION_SECRET || 'default-secret';
const SESSION_COOKIE = 'admin_session';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

interface SessionPayload {
  userId: number;
  email: string;
  exp: number;
}

// ─── Token signing (HMAC-SHA256 + base64url) ───

function sign(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${signature}`;
}

function verify(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, signature] = parts;
    const expected = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(data)
      .digest('base64url');
    if (signature !== expected) return null;
    const payload: SessionPayload = JSON.parse(
      Buffer.from(data, 'base64url').toString()
    );
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

// ─── Auth Functions ───

export async function login(
  email: string,
  password: string
): Promise<AdminUser | null> {
  const user = db
    .prepare('SELECT * FROM admin_users WHERE email = ?')
    .get(email) as AdminUser | undefined;
  if (!user) return null;
  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return null;
  return user;
}

export function createSessionToken(user: AdminUser): string {
  return sign({
    userId: user.id,
    email: user.email,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  });
}

/** Call only from Route Handlers or Server Actions */
export function setSessionCookie(token: string): void {
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
}

/** Call only from Route Handlers or Server Actions */
export function clearSessionCookie(): void {
  const cookieStore = cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** For Server Components — read-only cookie access */
export function getSession(): SessionPayload | null {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verify(token);
}

/** For middleware / route-level auth — uses NextRequest cookies */
export function getSessionFromRequest(
  request: NextRequest
): SessionPayload | null {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verify(token);
}
