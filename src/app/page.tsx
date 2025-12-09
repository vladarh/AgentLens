// src/app/page.tsx
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-xl font-bold">🔍 AgentTracker</div>
          <div className="flex gap-4">
            <Link 
              href="/pricing" 
              className="text-gray-400 hover:text-white transition"
            >
              Pricing
            </Link>
            <Link 
              href="/dashboard" 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold mb-6">
          Track AI Agents
          <span className="text-blue-400"> Before Everyone Else</span>
        </h1>
        <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
          Monitor performance, revenue, and token metrics of AI agents 
          across all major platforms. Find profitable agents early.
        </p>
        <div className="flex gap-4 justify-center">
          <Link 
            href="/dashboard"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium text-lg transition"
          >
            Start Tracking Free →
          </Link>
          <Link 
            href="/pricing"
            className="px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded-xl font-medium text-lg transition"
          >
            View Pricing
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon="📊"
            title="Real-Time Metrics"
            description="Token price, market cap, holders, trading volume — updated every minute"
          />
          <FeatureCard
            icon="💰"
            title="Revenue Tracking"
            description="See which agents actually generate revenue, not just hype"
          />
          <FeatureCard
            icon="🔔"
            title="Smart Alerts"
            description="Get notified when agents spike in usage or price moves significantly"
          />
          <FeatureCard
            icon="📈"
            title="Historical Data"
            description="30-day trends for Pro users. Spot patterns before others."
          />
          <FeatureCard
            icon="🔗"
            title="Multi-Platform"
            description="Track agents across Virtuals, Vader, Eliza, and more"
          />
          <FeatureCard
            icon="🔌"
            title="API Access"
            description="Build your own tools with our API (Unlimited plan)"
          />
        </div>
      </section>

      {/* Social Proof */}
      <section className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="grid md:grid-cols-3 gap-8">
          <StatCard number="50+" label="Agents Tracked" />
          <StatCard number="$2M+" label="Volume Monitored" />
          <StatCard number="500+" label="Active Users" />
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl p-12 border border-blue-500/30">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Find the Next 100x Agent?
          </h2>
          <p className="text-gray-400 mb-8">
            Free tier includes 10 agents. No credit card required.
          </p>
          <Link 
            href="/dashboard"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium text-lg transition inline-block"
          >
            Start Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500">
          <p>© 2024 AgentTracker. Built for the AI agent economy.</p>
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({ icon, title, description }: { 
  icon: string; 
  title: string; 
  description: string;
}) {
  return (
    <div className="p-6 bg-gray-800/50 rounded-xl border border-gray-700">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-4xl font-bold text-blue-400">{number}</div>
      <div className="text-gray-400">{label}</div>
    </div>
  );
}
