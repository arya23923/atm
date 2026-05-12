import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET!;

export interface Session {
  userId: string;
  iat?: number;
  exp?: number;
}

export async function createToken(userId: string): Promise<string> {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '5m' });
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as Session;
    return decoded;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('atm_token')?.value;
  
  if (!token) return null;
  
  const decoded = await verifyToken(token);
  return decoded;
}