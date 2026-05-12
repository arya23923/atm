import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Transaction from '@/lib/models/Transaction';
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
    const transactions = await Transaction.find({ userId: session.userId })
      .sort({ date: -1 })
      .limit(50);
    
    return NextResponse.json(transactions);
  } catch (error) {
    return handleError(error);
  }
}