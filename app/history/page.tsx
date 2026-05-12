'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface Transaction {
  _id: string;
  type: string;
  amount: number;
  date: string;
  balance: number;
}

export default function HistoryPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch('/api/transactions/me');
      const data = await res.json();
      if (res.ok) setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      if (isMounted) {
        await fetchTransactions();
      }
    };
    
    loadData();
    
    return () => {
      isMounted = false;
    };
  }, [fetchTransactions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <div className="bg-white shadow-lg">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Transaction History</h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
      
      <div className="container mx-auto max-w-4xl p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-center">No transactions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Date</th>
                    <th className="p-3 text-left">Type</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction: Transaction) => (
                    <tr key={transaction._id} className="border-t">
                      <td className="p-3">{new Date(transaction.date).toLocaleString()}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-sm ${
                          transaction.type === 'deposit' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {transaction.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-right">${transaction.amount.toFixed(2)}</td>
                      <td className="p-3 text-right">${transaction.balance.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}