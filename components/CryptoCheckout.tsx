// components/CryptoCheckout.tsx
'use client';

import { useState } from 'react';

export function CryptoCheckout({ plan, price }: { plan: string; price: number }) {
  const [paymentData, setPaymentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const initiatePayment = async () => {
    setIsLoading(true);
    const res = await fetch('/api/checkout/crypto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    setPaymentData(data);
    setIsLoading(false);
  };

  if (paymentData) {
    return (
      <div className="p-6 bg-gray-800 rounded-xl text-center">
        <h3 className="text-lg font-bold mb-4">Send Payment</h3>
        
        <div className="bg-gray-700 p-4 rounded-lg mb-4">
          <div className="text-sm text-gray-400 mb-1">Amount</div>
          <div className="text-2xl font-bold">{paymentData.amount} USDC</div>
          <div className="text-sm text-gray-400">{paymentData.network}</div>
        </div>

        <div className="bg-gray-700 p-4 rounded-lg mb-4">
          <div className="text-sm text-gray-400 mb-1">Send to</div>
          <div className="font-mono text-sm break-all">{paymentData.address}</div>
        </div>

        <button
          onClick={() => navigator.clipboard.writeText(paymentData.address)}
          className="px-4 py-2 bg-blue-600 rounded-lg text-sm"
        >
          Copy Address
        </button>

        <p className="mt-4 text-sm text-gray-400">
          After sending, your account will be upgraded within 5 minutes.
        </p>
      </div>
    );
  }

  return (
    <button
      onClick={initiatePayment}
      disabled={isLoading}
      className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium"
    >
      {isLoading ? 'Loading...' : `Pay ${price} USDC`}
    </button>
  );
}
