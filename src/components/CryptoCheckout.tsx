'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/hooks/useUser';

interface CryptoCheckoutProps {
  plan: 'PRO' | 'UNLIMITED';
  price: number;
  onClose?: () => void;
  onSuccess?: () => void;
}

export function CryptoCheckout({ plan, price, onClose, onSuccess }: CryptoCheckoutProps) {
  const { user } = useUser();
  const [paymentData, setPaymentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'address' | 'amount' | null>(null);
  const [status, setStatus] = useState<'idle' | 'waiting' | 'success' | 'expired'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Poll for payment status
  useEffect(() => {
    if (!paymentData?.paymentId || status === 'success' || status === 'expired') return;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/payments/status?id=${paymentData.paymentId}`);
        const data = await res.json();
        
        if (data.upgraded || data.paymentStatus === 'completed') {
          setStatus('success');
          onSuccess?.();
        } else if (data.paymentStatus === 'expired') {
          setStatus('expired');
        }
      } catch (err) {
        console.error('Status check error:', err);
      }
    };

    const interval = setInterval(checkStatus, 5000);
    checkStatus();

    return () => clearInterval(interval);
  }, [paymentData?.paymentId, status, onSuccess]);

  // Countdown timer
  useEffect(() => {
    if (!paymentData?.expiresAt) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const expires = new Date(paymentData.expiresAt).getTime();
      const diff = Math.max(0, Math.floor((expires - now) / 1000));
      setTimeLeft(diff);
      
      if (diff === 0) setStatus('expired');
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [paymentData?.expiresAt]);

  const initiatePayment = async () => {
    if (!user) {
      setError('Please sign in first');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to create payment');
      
      setPaymentData(data);
      setStatus('waiting');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string, type: 'address' | 'amount') => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // SUCCESS STATE
  if (status === 'success') {
    return (
      <div className="p-6 bg-gray-800 rounded-xl border border-green-500">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold text-green-400 mb-2">Payment Confirmed!</h3>
          <p className="text-gray-300 mb-6">Your account has been upgraded to {plan}</p>
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-xl font-medium transition"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // EXPIRED STATE
  if (status === 'expired') {
    return (
      <div className="p-6 bg-gray-800 rounded-xl border border-gray-700">
        <div className="text-center">
          <div className="text-4xl mb-4">⏰</div>
          <h3 className="text-xl font-bold mb-2">Payment Expired</h3>
          <p className="text-gray-400 mb-6">This payment request has expired</p>
          <button
            onClick={() => {
              setPaymentData(null);
              setStatus('idle');
              setError(null);
            }}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition"
          >
            Create New Payment
          </button>
          {onClose && (
            <button onClick={onClose} className="w-full mt-3 py-2 text-gray-400 hover:text-white transition">
              Cancel
            </button>
          )}
        </div>
      </div>
    );
  }

  // WAITING FOR PAYMENT STATE
  if (paymentData && status === 'waiting') {
    return (
      <div className="p-6 bg-gray-800 rounded-xl border border-gray-700">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">💳</div>
          <h3 className="text-xl font-bold">Complete Payment</h3>
          <p className="text-gray-400 text-sm">Send the exact amount below</p>
        </div>

        {/* Timer */}
        <div className="mb-4 p-3 bg-gray-700/50 rounded-lg text-center">
          <span className="text-sm text-gray-400">Expires in: </span>
          <span className={`font-mono font-bold ${timeLeft < 300 ? 'text-orange-400' : 'text-white'}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
        
        {/* Amount - IMPORTANT */}
        <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg mb-4">
          <div className="text-sm text-green-400 mb-1 text-center">Send EXACTLY this amount:</div>
          <div className="flex items-center justify-center gap-3">
            <div className="text-3xl font-bold text-green-400 font-mono">
              {paymentData.amount.toFixed(6)} USDC
            </div>
            <button
              onClick={() => copyToClipboard(paymentData.amount.toString(), 'amount')}
              className={`p-2 rounded-lg transition ${copied === 'amount' ? 'bg-green-600' : 'bg-green-600 hover:bg-green-500'}`}
              title="Copy amount"
            >
              {copied === 'amount' ? '✓' : '📋'}
            </button>
          </div>
          <div className="text-xs text-green-400/70 text-center mt-1">(Base Network)</div>
        </div>

        {/* Address */}
        <div className="bg-gray-700 p-4 rounded-lg mb-4">
          <div className="text-sm text-gray-400 mb-2">Send to:</div>
          <div className="font-mono text-sm break-all bg-gray-800 p-3 rounded mb-2">
            {paymentData.address}
          </div>
          <button
            onClick={() => copyToClipboard(paymentData.address, 'address')}
            className={`w-full py-2 rounded-lg font-medium transition ${
              copied === 'address' ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-500'
            }`}
          >
            {copied === 'address' ? '✓ Copied!' : '📋 Copy Address'}
          </button>
        </div>

        {/* Status indicator */}
        <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-blue-500/10 rounded-lg">
          <div className="animate-pulse w-2 h-2 bg-blue-500 rounded-full"></div>
          <span className="text-sm text-blue-400">Waiting for payment...</span>
        </div>

        {/* Important notes */}
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-sm">
          <div className="font-medium text-yellow-400 mb-2">⚠️ Important:</div>
          <ul className="text-yellow-200/80 space-y-1">
            <li>• Send <strong>exactly</strong> {paymentData.amount.toFixed(6)} USDC</li>
            <li>• Use <strong>Base</strong> network only</li>
            <li>• Account upgrades <strong>automatically</strong></li>
            <li>• Page will update when payment is received</li>
          </ul>
        </div>

        {onClose && (
          <button onClick={onClose} className="w-full mt-4 py-2 text-gray-400 hover:text-white transition">
            Cancel
          </button>
        )}
      </div>
    );
  }

  // INITIAL STATE
  return (
    <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 text-center">
      <div className="text-4xl mb-4">🔐</div>
      <h3 className="text-xl font-bold mb-2">Upgrade to {plan}</h3>
      <p className="text-gray-400 mb-6">Pay with crypto on Base network</p>
      
      <div className="text-3xl font-bold mb-2">
        ${price} <span className="text-lg text-gray-400">USDC</span>
      </div>
      <p className="text-sm text-gray-500 mb-6">+ small unique decimal for tracking</p>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <button
        onClick={initiatePayment}
        disabled={isLoading}
        className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-50"
      >
        {isLoading ? 'Creating Payment...' : `Pay ${price} USDC`}
      </button>

      <div className="mt-4 text-xs text-gray-500">
        ✓ Automatic verification • ✓ Instant upgrade
      </div>

      {onClose && (
        <button onClick={onClose} className="w-full mt-4 py-2 text-gray-400 hover:text-white transition">
          Cancel
        </button>
      )}
    </div>
  );
}
