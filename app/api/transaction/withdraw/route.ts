import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import Transaction from '@/lib/models/Transaction';
import { getSession } from '@/lib/auth';
import { handleError, AppError } from '@/lib/error-handler';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      throw new AppError(401, 'Unauthorized');
    }
    
    await connectDB();
    const { amount } = await req.json();
    
    if (amount <= 0) {
      throw new AppError(400, 'Invalid amount');
    }
    
    const user = await User.findById(session.userId);
    
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    
    if (user.balance < amount) {
      throw new AppError(400, 'Insufficient funds');
    }
    
    const newBalance = user.balance - amount;
    user.balance = newBalance;
    await user.save();
    
    await Transaction.create({
      userId: user._id,
      type: 'withdraw',
      amount,
      balance: newBalance
    });
    
    return NextResponse.json({ 
      success: true, 
      balance: newBalance,
      message: `Withdrawn $${amount} successfully`
    });
  } catch (error) {
    return handleError(error);
  }
}