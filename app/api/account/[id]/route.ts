import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { getSession } from '@/lib/auth';
import { handleError, AppError } from '@/lib/error-handler';

// Remove unused parameters completely since we use session
export async function GET() {
  try {
    const session = await getSession();
    if (!session || typeof session === 'string' || !session.userId) {
      throw new AppError(401, 'Unauthorized');
    }
    
    await connectDB();
    const user = await User.findById(session.userId).select('-pin');
    
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    
    return NextResponse.json({
      id: user._id,
      accountNumber: user.accountNumber,
      accountHolder: user.accountHolder,
      balance: user.balance
    });
  } catch (error) {
    return handleError(error);
  }
}