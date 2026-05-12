#!/usr/bin/env node

import { execSync } from 'child_process';

async function runChecks() {
  console.log('Running pre-build checks...\n');
  
  console.log('1. Checking TypeScript...');
  try {
    execSync('npx tsc --noEmit', { stdio: 'pipe' });
    console.log('✓ TypeScript OK\n');
  } catch {
    console.error(' TypeScript errors found');
    process.exit(1);
  }
  
  console.log('2. Running ESLint...');
  try {
    execSync('npm run lint', { stdio: 'pipe' });
    console.log('✓ ESLint OK\n');
  } catch {
    console.error(' ESLint errors found');
    process.exit(1);
  }
  
  console.log(' All pre-build checks passed!');
  process.exit(0);
}

runChecks().catch(() => {
  console.error(' Pre-build check failed');
  process.exit(1);
});