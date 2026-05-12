import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { handleError, AppError } from '@/lib/error-handler';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    
    const { accountHolder, pin, confirmPin, initialDeposit = 0 } = await req.json();
    
    // Validation
    if (!accountHolder || !pin) {
      throw new AppError(400, 'Account holder name and PIN are required');
    }
    
    if (pin !== confirmPin) {
      throw new AppError(400, 'PINs do not match');
    }
    
    if (!/^\d{4}$/.test(pin)) {
      throw new AppError(400, 'PIN must be exactly 4 digits');
    }
    
    if (accountHolder.length < 2) {
      throw new AppError(400, 'Account holder name must be at least 2 characters');
    }
    
    if (initialDeposit < 0) {
      throw new AppError(400, 'Initial deposit cannot be negative');
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ accountHolder });
    if (existingUser) {
      throw new AppError(409, 'Account holder name already exists');
    }
    
    // Generate unique account number (now using const)
    const accountNumber = await generateAccountNumber();
    
    // Hash PIN
    const hashedPin = await bcrypt.hash(pin, 10);
    
    // Create user
    const user = await User.create({
      accountNumber,
      accountHolder,
      pin: hashedPin,
      balance: initialDeposit
    });
    
    // Create initial transaction if deposit > 0
    if (initialDeposit > 0) {
      const Transaction = (await import('@/lib/models/Transaction')).default;
      await Transaction.create({
        userId: user._id,
        type: 'deposit',
        amount: initialDeposit,
        balance: initialDeposit,
        date: new Date()
      });
    }
    
    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      account: {
        accountNumber: user.accountNumber,
        accountHolder: user.accountHolder,
        balance: user.balance
      }
    }, { status: 201 });
    
  } catch (error) {
    return handleError(error);
  }
}

// Helper function to generate unique account number
async function generateAccountNumber(): Promise<string> {
  const prefix = 'ACC';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  const accountNumber = `${prefix}${timestamp}${random}`; // Changed to const
  
  // Check if account number already exists
  const existingUser = await User.findOne({ accountNumber });
  if (existingUser) {
    // Recursive call with new random number
    return generateAccountNumber();
  }
  
  return accountNumber;
}