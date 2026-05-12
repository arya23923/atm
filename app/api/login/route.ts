import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { createToken } from '@/lib/auth';
import { handleError, AppError } from '@/lib/error-handler';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    
    const { pin, accountNumber } = await req.json();
    
    if (!pin || !accountNumber) {
      throw new AppError(400, 'PIN and account number are required');
    }
    
    if (!/^\d{4}$/.test(pin)) {
      throw new AppError(400, 'PIN must be 4 digits');
    }
    
    const user = await User.findOne({ accountNumber }).select('+pin');
    
    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }
    
    const isValid = await bcrypt.compare(pin, user.pin);
    
    if (!isValid) {
      throw new AppError(401, 'Invalid credentials');
    }
    
    const token = await createToken(user._id.toString());
    
    const response = NextResponse.json({ 
      success: true, 
      user: { 
        id: user._id, 
        name: user.accountHolder, 
        balance: user.balance 
      }
    });
    
    response.cookies.set('atm_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 300,
      path: '/',
    });
    
    return response;
  } catch (error) {
    return handleError(error);
  }
}