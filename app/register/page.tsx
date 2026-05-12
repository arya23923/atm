'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    accountHolder: '',
    pin: '',
    confirmPin: '',
    initialDeposit: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (formData.pin !== formData.confirmPin) {
      setError('PINs do not match');
      setLoading(false);
      return;
    }

    if (!/^\d{4}$/.test(formData.pin)) {
      setError('PIN must be exactly 4 digits');
      setLoading(false);
      return;
    }

    const deposit = parseFloat(formData.initialDeposit);
    if (isNaN(deposit) || deposit < 0) {
      setError('Please enter a valid initial deposit amount');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountHolder: formData.accountHolder,
          pin: formData.pin,
          confirmPin: formData.confirmPin,
          initialDeposit: deposit
        })
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`Account created successfully! Your account number is: ${data.account.accountNumber}`);
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h1>
          <p className="text-gray-600">Open a new bank account</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-medium">Full Name</label>
            <input
              type="text"
              value={formData.accountHolder}
              onChange={(e) => setFormData({...formData, accountHolder: e.target.value})}
              className="w-full p-3 border-2 border-gray-300 text-gray-700 rounded-lg focus:border-blue-500 focus:outline-none transition"
              placeholder="John Doe"
              required
              minLength={2}
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-medium">4-digit PIN</label>
            <input
              type="password"
              maxLength={4}
              pattern="\d{4}"
              value={formData.pin}
              onChange={(e) => setFormData({...formData, pin: e.target.value.replace(/\D/g, '')})}
              className="w-full p-3 text-center text-2xl text-gray-700 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition"
              placeholder="••••"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-medium">Confirm PIN</label>
            <input
              type="password"
              maxLength={4}
              pattern="\d{4}"
              value={formData.confirmPin}
              onChange={(e) => setFormData({...formData, confirmPin: e.target.value.replace(/\D/g, '')})}
              className="w-full p-3 text-center text-2xl text-gray-700 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition"
              placeholder="••••"
              required
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 font-medium">Initial Deposit ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.initialDeposit}
              onChange={(e) => setFormData({...formData, initialDeposit: e.target.value})}
              className="w-full p-3 border-2 border-gray-300 text-gray-700 rounded-lg focus:border-blue-500 focus:outline-none transition"
              placeholder="0.00"
              required
            />
            <p className="text-sm text-gray-500 mt-1">Minimum deposit: $0.00</p>
          </div>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
              {success}
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}