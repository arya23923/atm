'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Account {
  id: string;
  accountNumber: string;
  accountHolder: string;
  balance: number;
}

export default function DashboardPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchAccount = useCallback(async () => {
    try {
      const res = await fetch('/api/account/me');
      const data = await res.json();
      if (res.ok) {
        setAccount(data);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Failed to fetch account:', error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleLogout = useCallback(async () => {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/login');
  }, [router]);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      if (isMounted) {
        await fetchAccount();
      }
    };
    
    loadData();
    
    // Auto logout timer (5 minutes)
    const timer = setTimeout(() => {
      handleLogout();
    }, 300000);
    
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [fetchAccount, handleLogout]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">ATM Simulator</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>
      
      <div className="container mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-3xl font-bold text-gray-700 mb-4">Welcome, {account?.accountHolder}!</h2>
          <div className="bg-gray-100 p-4 rounded-lg mb-4">
            <p className="text-gray-600">Account Number</p>
            <p className="text-xl font-mono font-bold text-gray-700">{account?.accountNumber}</p>
          </div>
          <div className="bg-green-100 p-6 rounded-lg">
            <p className="text-gray-600">Current Balance</p>
            <p className="text-4xl font-bold text-green-600">
              ${account?.balance?.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link href="/transaction" className="bg-blue-600 text-white p-6 rounded-lg hover:bg-blue-700 transition text-center">
            <h3 className="text-xl font-bold mb-2">Transactions</h3>
            <p>Deposit or Withdraw money</p>
          </Link>
          
          <Link href="/history" className="bg-purple-600 text-white p-6 rounded-lg hover:bg-purple-700 transition text-center">
            <h3 className="text-xl font-bold mb-2">Transaction History</h3>
            <p>View all your transactions</p>
          </Link>
        </div>
      </div>
    </div>
  );
}