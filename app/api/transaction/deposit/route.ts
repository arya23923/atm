import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import Transaction from '@/lib/models/Transaction';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    await connectDB();
    const { amount } = await req.json();
    
    if (amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }
    
    const user = await User.findById(session.userId);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const newBalance = user.balance + amount;
    user.balance = newBalance;
    await user.save();
    
    await Transaction.create({
      userId: user._id,
      type: 'deposit',
      amount,
      balance: newBalance
    });
    
    return NextResponse.json({ 
      success: true, 
      balance: newBalance,
      message: `Deposited $${amount} successfully`
    });
  } catch (error) {
    return NextResponse.json({ error: 'Transaction failed' }, { status: 500 });
  }
}