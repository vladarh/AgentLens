'use client';

import { useState } from 'react';

interface CryptoCheckoutProps {
  plan: 'PRO' | 'UNLIMITED';
  price: number;
  onClose?: () => void;
}

export function CryptoCheckout({ plan, price, onClose }: CryptoCheckoutProps) {
  const [paymentData, setPaymentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const initiatePayment = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const res = await fetch('/api/checkout/crypto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create payment');
      }
      
      setPaymentData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyAddress = async () => {
    await navigator.clipboard.writeText(paymentData.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (paymentData) {
    return (
      <div className="p-6 bg-gray-800 rounded-xl border border-gray-700">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">💳</div>
          <h3 className="text-xl font-bold">Complete Payment</h3>
          <p className="text-gray-400 text-sm">Send exactly this amount</p>
        </div>
        
        <div className="bg-gray-700 p-4 rounded-lg mb-4 text-center">
          <div className="text-sm text-gray-400 mb-1">Amount</div>
          <div className="text-3xl font-bold text-green-400">{paymentData.amount} USDC</div>
          <div className="text-sm text-gray-400">{paymentData.network} Network</div>
        </div>

        <div className="bg-gray-700 p-4 rounded-lg mb-4">
          <div className="text-sm text-gray-400 mb-2">Send to:</div>
          <div className="font-mono text-sm break-all bg-gray-800 p-3 rounded">
            {paymentData.address}
          </div>
        </div>

        <button
          onClick={copyAddress}
          className={`w-full py-3 rounded-lg font-medium transition mb-4 ${
            copied 
              ? 'bg-green-600 text-white' 
              : 'bg-blue-600 hover:bg-blue-500 text-white'
          }`}
        >
          {copied ? '✓ Copied!' : '📋 Copy Address'}
        </button>

        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-sm">
          <div className="font-medium text-yellow-400 mb-2">⚠️ Important:</div>
          <ul className="text-yellow-200/80 space-y-1">
            <li>• Send exactly {paymentData.amount} USDC</li>
            <li>• Use Base network only</li>
            <li>• Account upgraded within 24h</li>
          </ul>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="w-full mt-4 py-2 text-gray-400 hover:text-white transition"
          >
            Done
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 text-center">
      <div className="text-4xl mb-4">🔐</div>
      <h3 className="text-xl font-bold mb-2">Upgrade to {plan}</h3>
      <p className="text-gray-400 mb-6">Pay with crypto</p>
      
      <div className="text-3xl font-bold mb-6">
        ${price} <span className="text-lg text-gray-400">USDC</span>
      </div>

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
        {isLoading ? 'Loading...' : `Pay ${price} USDC`}
      </button>
    </div>
  );
}
