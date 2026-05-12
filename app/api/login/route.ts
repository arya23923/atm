import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { createToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { pin, accountNumber = 'ACC001' } = await req.json(); // Demo account
    
    const user = await User.findOne({ accountNumber });
    
    if (!user) {
      return NextResponse.json({ error: 'Account not found' }, { status: 401 });
    }
    
    const isValid = await bcrypt.compare(pin, user.pin);
    
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 });
    }
    
    const token = await createToken(user._id.toString());
    
    const response = NextResponse.json({ 
      success: true, 
      user: { id: user._id, name: user.accountHolder, balance: user.balance }
    });
    
    response.cookies.set('atm_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 300, // 5 minutes
    });
    
    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}