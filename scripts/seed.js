import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env.local') });

import User from '../lib/models/User.js';
import Transaction from '../lib/models/Transaction.js';

async function seed() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});
    console.log('Cleared existing data');
    
    // Create demo user
    const hashedPin = await bcrypt.hash('1234', 10);
    const user = await User.create({
      accountNumber: 'ACC001',
      accountHolder: 'John Doe',
      pin: hashedPin,
      balance: 1000.00
    });
    
    console.log('\nDemo user created successfully:');
    console.log('----------------------------------------');
    console.log('Account Number: ACC001');
    console.log('PIN: 1234');
    console.log('Account Holder: John Doe');
    console.log('Initial Balance: $1000.00');
    console.log('User ID:', user._id.toString());
    console.log('----------------------------------------\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seed();