#!/usr/bin/env node

import { execSync, ExecSyncOptions } from 'child_process';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env.local') });

interface CheckResult {
  name: string;
  passed: boolean;
  error?: string;
}

interface ExecError extends Error {
  stderr?: string;
  stdout?: string;
  status?: number;
}

async function runChecks(): Promise<void> {
  console.log('🔍 Running pre-build checks...\n');
  
  const checks: CheckResult[] = [];
  
  // Check 1: Environment variables
  console.log('1. Checking environment variables...');
  const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET'];
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    checks.push({
      name: 'Environment Variables',
      passed: false,
      error: `Missing: ${missingVars.join(', ')}`
    });
    console.error(` Missing required environment variables: ${missingVars.join(', ')}`);
  } else {
    checks.push({ name: 'Environment Variables', passed: true });
    console.log(' Environment variables OK\n');
  }
  
  // Check 2: TypeScript compilation
  console.log('2. Checking TypeScript...');
  try {
    const options: ExecSyncOptions = { 
      stdio: 'pipe',
      encoding: 'utf-8'
    };
    execSync('npx tsc --noEmit', options);
    checks.push({ name: 'TypeScript', passed: true });
    console.log(' TypeScript OK\n');
  } catch (error) {
    const execError = error as ExecError;
    const errorMessage = execError.stderr || execError.message || 'Unknown error';
    checks.push({ name: 'TypeScript', passed: false, error: errorMessage });
    console.error(' TypeScript errors found');
    console.error(errorMessage);
  }
  
  // Check 3: ESLint
  console.log('3. Running ESLint...');
  try {
    const options: ExecSyncOptions = { 
      stdio: 'pipe',
      encoding: 'utf-8'
    };
    execSync('npm run lint', options);
    checks.push({ name: 'ESLint', passed: true });
    console.log(' ESLint OK\n');
  } catch (error) {
    const execError = error as ExecError;
    const errorMessage = execError.stderr || execError.message || 'Unknown error';
    checks.push({ name: 'ESLint', passed: false, error: errorMessage });
    console.error(' ESLint errors found');
    console.error(errorMessage);
  }
  
  // Check 4: Database connection
  console.log('4. Testing database connection...');
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI not defined');
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    await mongoose.connection.db?.admin().ping();
    await mongoose.disconnect();
    
    checks.push({ name: 'Database Connection', passed: true });
    console.log(' Database connection OK\n');
  } catch (error) {
    const dbError = error as Error;
    checks.push({ name: 'Database Connection', passed: false, error: dbError.message });
    console.error(' Database connection failed');
    console.error(dbError.message);
  }
  
  // Summary
  console.log('\n Check Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  const failedChecks = checks.filter(check => !check.passed);
  
  checks.forEach(check => {
    const status = check.passed ? '✅' : '❌';
    console.log(`${status} ${check.name}`);
    if (check.error && !check.passed) {
      console.log(`   Error: ${check.error.substring(0, 200)}`);
    }
  });
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  if (failedChecks.length > 0) {
    console.log(`\n ${failedChecks.length} check(s) failed. Please fix before building.\n`);
    process.exit(1);
  } else {
    console.log('\n All pre-build checks passed!\n');
    process.exit(0);
  }
}

// Run the checks
runChecks().catch((error) => {
  const err = error as Error;
  console.error(' Pre-build check failed with error:', err.message);
  process.exit(1);
});