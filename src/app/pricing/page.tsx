'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { CryptoCheckout } from '@/components/CryptoCheckout';

export default function PricingPage() {
  const { user, plan } = useUser();
  const router = useRouter();
  const [checkoutPlan, setCheckoutPlan] = useState<'PRO' | 'UNLIMITED' | null>(null);

  const handleUpgrade = (selectedPlan: 'PRO' | 'UNLIMITED') => {
    if (!user) {
      router.push('/login');
      return;
    }
    setCheckoutPlan(selectedPlan);
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white">
      <nav className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">🔍 AgentLens</Link>
          <Link 
            href={user ? '/dashboard' : '/login'}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition"
          >
            {user ? 'Dashboard' : 'Sign In'}
          </Link>
        </div>
      </nav>

      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Simple Pricing</h1>
          <p className="text-gray-400 text-lg">Pay with crypto. Upgrade instantly.</p>
        </div>

        {checkoutPlan && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="max-w-md w-full">
              <CryptoCheckout 
                plan={checkoutPlan} 
                price={checkoutPlan === 'PRO' ? 9 : 29}
                onClose={() => setCheckoutPlan(null)}
              />
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-8 bg-gray-800 rounded-2xl border border-gray-700">
            <h3 className="text-xl font-bold mb-2">Free</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">$0</span>
            </div>
            <ul className="space-y-3 mb-8">
              {['5 agents tracked', '24h data only', 'Basic metrics'].map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  <span className="text-gray-300">{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href={user ? '/dashboard' : '/login'}
              className="block text-center py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition"
            >
              {plan === 'FREE' ? 'Current Plan' : 'Get Started'}
            </Link>
          </div>

          <div className="p-8 bg-gradient-to-b from-blue-600/20 to-purple-600/20 rounded-2xl border-2 border-blue-500 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-600 text-xs font-medium rounded-full">
              POPULAR
            </div>
            <h3 className="text-xl font-bold mb-2">Pro</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">$9</span>
              <span className="text-gray-400">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {['50 agents tracked', '30-day history', 'Price alerts', 'Revenue tracking'].map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  <span className="text-gray-300">{f}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleUpgrade('PRO')}
              disabled={plan === 'PRO'}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-50"
            >
              {plan === 'PRO' ? 'Current Plan' : 'Upgrade — 9 USDC'}
            </button>
          </div>

          <div className="p-8 bg-gray-800 rounded-2xl border border-gray-700">
            <h3 className="text-xl font-bold mb-2">Unlimited</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">$29</span>
              <span className="text-gray-400">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {['Unlimited agents', '90-day history', 'Unlimited alerts', 'API access'].map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  <span className="text-gray-300">{f}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleUpgrade('UNLIMITED')}
              disabled={plan === 'UNLIMITED'}
              className="w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition disabled:opacity-50"
            >
              {plan === 'UNLIMITED' ? 'Current Plan' : 'Upgrade — 29 USDC'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
