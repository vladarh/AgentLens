// src/app/pricing/page.tsx
'use client';

import Link from 'next/link';
import { PLANS } from '@/lib/constants';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">🔍 AgentTracker</Link>
          <Link 
            href="/dashboard" 
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
          <p className="text-gray-400 text-lg">
            Start free. Upgrade when you need more.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Free */}
          <PricingCard
            name="Free"
            price={0}
            features={[
              '10 agents tracked',
              '24h data only',
              'Basic metrics',
              'Community support',
            ]}
            cta="Get Started"
            ctaLink="/dashboard"
            highlight={false}
          />

          {/* Pro */}
          <PricingCard
            name="Pro"
            price={9}
            features={[
              '100 agents tracked',
              '30-day historical data',
              'Price & volume alerts',
              'Revenue tracking',
              'Email support',
            ]}
            cta="Upgrade to Pro"
            ctaLink="/dashboard?upgrade=pro"
            highlight={true}
            badge="MOST POPULAR"
          />

          {/* Unlimited */}
          <PricingCard
            name="Unlimited"
            price={29}
            features={[
              'Unlimited agents',
              '90-day historical data',
              'Unlimited alerts',
              'API access',
              'Priority support',
              'Custom integrations',
            ]}
            cta="Go Unlimited"
            ctaLink="/dashboard?upgrade=unlimited"
            highlight={false}
          />
        </div>

        {/* FAQ */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <FAQItem
              question="Can I cancel anytime?"
              answer="Yes, cancel anytime from your dashboard. No questions asked."
            />
            <FAQItem
              question="What payment methods do you accept?"
              answer="All major credit cards via Stripe. Crypto payments coming soon."
            />
            <FAQItem
              question="Is there a free trial for Pro?"
              answer="Start with Free tier, upgrade when you hit limits. No trial needed."
            />
            <FAQItem
              question="Can I get a refund?"
              answer="Yes, within 7 days of purchase if you're not satisfied."
            />
          </div>
        </div>
      </section>
    </main>
  );
}

function PricingCard({ 
  name, 
  price, 
  features, 
  cta, 
  ctaLink, 
  highlight,
  badge,
}: {
  name: string;
  price: number;
  features: string[];
  cta: string;
  ctaLink: string;
  highlight: boolean;
  badge?: string;
}) {
  return (
    <div className={`
      p-8 rounded-2xl relative
      ${highlight 
        ? 'bg-gradient-to-b from-blue-600/20 to-purple-600/20 border-2 border-blue-500' 
        : 'bg-gray-800 border border-gray-700'
      }
    `}>
      {badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-600 text-xs font-medium rounded-full">
          {badge}
        </div>
      )}
      
      <h3 className="text-xl font-bold mb-2">{name}</h3>
      <div className="mb-6">
        <span className="text-4xl font-bold">${price}</span>
        {price > 0 && <span className="text-gray-400">/month</span>}
      </div>
      
      <ul className="space-y-3 mb-8">
        {features.map((feature, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            <span className="text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>
      
      <Link
        href={ctaLink}
        className={`
          block text-center py-3 rounded-xl font-medium transition
          ${highlight 
            ? 'bg-blue-600 hover:bg-blue-500 text-white' 
            : 'bg-gray-700 hover:bg-gray-600 text-white'
          }
        `}
      >
        {cta}
      </Link>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="p-4 bg-gray-800/50 rounded-xl">
      <h4 className="font-medium mb-2">{question}</h4>
      <p className="text-gray-400 text-sm">{answer}</p>
    </div>
  );
}
