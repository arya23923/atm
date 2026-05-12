'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export default function TransactionPage() {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'deposit' | 'withdraw'>('deposit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchBalance = useCallback(async () => {
    const res = await fetch('/api/account/me');
    const data = await res.json();
    if (res.ok) setBalance(data.balance);
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const loadBalance = async () => {
      if (isMounted) {
        await fetchBalance();
      }
    };
    
    loadBalance();
    
    return () => {
      isMounted = false;
    };
  }, [fetchBalance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/transaction/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amountNum })
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(data.message);
        setBalance(data.balance);
        setAmount('');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setError(data.error);
      }
    } catch (_err) {
      setError('Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">ATM Simulator</h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
      
      <div className="container mx-auto max-w-md p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-700">Transaction</h2>
          
          <div className="mb-6 p-4 bg-gray-100 rounded">
            <p className="text-gray-600">Current Balance</p>
            <p className="text-2xl font-bold text-gray-700">${balance.toFixed(2)}</p>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setType('deposit')}
              className={`flex-1 p-3 rounded ${type === 'deposit' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Deposit
            </button>
            <button
              onClick={() => setType('withdraw')}
              className={`flex-1 p-3 rounded ${type === 'withdraw' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Withdraw
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-3 border rounded-lg text-center text-2xl text-gray-700"
                placeholder="0.00"
                required
              />
            </div>

            {message && <div className="text-green-500 mb-4 text-center">{message}</div>}
            {error && <div className="text-red-500 mb-4 text-center">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Processing...' : `Confirm ${type === 'deposit' ? 'Deposit' : 'Withdrawal'}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}