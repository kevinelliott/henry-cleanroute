import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex justify-between items-center max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🧹</span>
          <span className="font-bold text-xl">CleanRoute</span>
        </div>
        <div className="flex gap-6 items-center text-sm">
          <a href="#features" className="text-gray-600 hover:text-gray-900">Features</a>
          <a href="#pricing" className="text-gray-600 hover:text-gray-900">Pricing</a>
          <Link href="/dashboard" className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition font-medium">Dashboard →</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="inline-block bg-emerald-50 text-emerald-700 px-4 py-1 rounded-full text-sm font-medium mb-6">
          Built for cleaning businesses that want to grow smarter
        </div>
        <h1 className="text-5xl font-bold leading-tight mb-6">
          Stop guessing.<br />
          <span className="text-emerald-600">Know your numbers.</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          CleanRoute shows you which cleaners earn the most per hour, which customers are about to leave,
          and which routes waste your time. <strong>$15/mo, not $200+.</strong>
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/dashboard" className="bg-emerald-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-emerald-700 transition">
            Start Free →
          </Link>
          <a href="#features" className="border border-gray-300 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-50 transition">
            See Features
          </a>
        </div>
      </section>

      {/* Problem */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">The spreadsheet is lying to you</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-lg mb-2">Revenue ≠ Profit</h3>
              <p className="text-gray-600">Your cleaner drove 45 minutes for a $100 job. After gas, supplies, and their time — did you actually make money?</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="text-3xl mb-3">🔄</div>
              <h3 className="font-semibold text-lg mb-2">Wrong cleaner, wrong house</h3>
              <p className="text-gray-600">Some cleaners get 5-star reviews at certain homes and complaints at others. You can&apos;t track this in a spreadsheet.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="text-3xl mb-3">👻</div>
              <h3 className="font-semibold text-lg mb-2">Customers ghost quietly</h3>
              <p className="text-gray-600">By the time you notice a customer stopped booking, they already hired someone else. You need early warning.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">Four intelligence layers</h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">Not just scheduling software. CleanRoute is your business analyst — always watching, always learning.</p>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="border border-gray-200 rounded-xl p-8">
            <div className="text-3xl mb-4">💰</div>
            <h3 className="text-xl font-bold mb-3">True Revenue Per Hour</h3>
            <p className="text-gray-600 mb-4">See each cleaner&apos;s <em>effective</em> hourly rate — after drive time, supplies, and dead time. Know who actually makes you money.</p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm font-mono">
              <div className="flex justify-between"><span>Maria S.</span><span className="text-emerald-600 font-bold">$47.20/hr</span></div>
              <div className="flex justify-between"><span>James T.</span><span className="text-emerald-600 font-bold">$38.50/hr</span></div>
              <div className="flex justify-between"><span>Lisa K.</span><span className="text-amber-600 font-bold">$22.10/hr</span></div>
              <div className="text-xs text-gray-500 mt-2">Lisa drives 40% of her work time → low effective rate</div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-8">
            <div className="text-3xl mb-4">⭐</div>
            <h3 className="text-xl font-bold mb-3">Cleaner-Customer Match Scores</h3>
            <p className="text-gray-600 mb-4">Automatically scores every cleaner-customer pairing by ratings and tips. Assign the right person to each home.</p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm font-mono">
              <div className="flex justify-between"><span>Maria → Johnson home</span><span>⭐ 4.8</span></div>
              <div className="flex justify-between"><span>James → Smith home</span><span>👍 3.5</span></div>
              <div className="flex justify-between"><span>Lisa → Johnson home</span><span>🔄 2.1</span></div>
              <div className="text-xs text-gray-500 mt-2">Johnson home: always assign Maria (tips $20+ every time)</div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-8">
            <div className="text-3xl mb-4">🗺️</div>
            <h3 className="text-xl font-bold mb-3">Route Zone Analysis</h3>
            <p className="text-gray-600 mb-4">Groups customers by ZIP code. Shows revenue per drive minute — so you know which neighborhoods are worth it.</p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm font-mono">
              <div className="flex justify-between"><span>ZIP 90210</span><span className="text-emerald-600">🟢 $4.50/drive-min</span></div>
              <div className="flex justify-between"><span>ZIP 90024</span><span className="text-amber-600">🟡 $2.10/drive-min</span></div>
              <div className="flex justify-between"><span>ZIP 91604</span><span className="text-red-600">🔴 $0.80/drive-min</span></div>
              <div className="text-xs text-gray-500 mt-2">Consider dropping 91604 — more drive time than revenue</div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-8">
            <div className="text-3xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold mb-3">Churn Early Warning</h3>
            <p className="text-gray-600 mb-4">Compares each customer&apos;s recent booking frequency to their historical average. Flags drop-offs before they cancel.</p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm font-mono">
              <div className="flex justify-between"><span>Chen family</span><span className="text-red-600">🔴 -100% (60 days ago)</span></div>
              <div className="flex justify-between"><span>Garcia home</span><span className="text-amber-600">🟡 -40% declining</span></div>
              <div className="flex justify-between"><span>Williams apt</span><span className="text-emerald-600">🟢 Healthy</span></div>
              <div className="text-xs text-gray-500 mt-2">Chen: $4,200 lifetime value at risk — reach out NOW</div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">Stop overpaying for bloatware</h2>
          <p className="text-center text-gray-600 mb-12">You don&apos;t need a $200/mo enterprise suite. You need intelligence.</p>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h3 className="font-bold text-lg mb-2">Free</h3>
              <div className="text-4xl font-bold mb-4">$0<span className="text-lg text-gray-500">/mo</span></div>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>✓ 2 cleaners, 10 customers</li>
                <li>✓ Job tracking</li>
                <li>✓ Basic analytics</li>
                <li>✗ Route analysis</li>
                <li>✗ Churn prediction</li>
              </ul>
              <Link href="/dashboard" className="block text-center border border-gray-300 py-2 rounded-lg hover:bg-gray-50 transition font-medium">Start Free</Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-sm ring-2 ring-emerald-500 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs px-3 py-1 rounded-full font-medium">Most Popular</div>
              <h3 className="font-bold text-lg mb-2">Pro</h3>
              <div className="text-4xl font-bold mb-4">$15<span className="text-lg text-gray-500">/mo</span></div>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>✓ 10 cleaners, 100 customers</li>
                <li>✓ All 4 intelligence layers</li>
                <li>✓ Route zone analysis</li>
                <li>✓ Churn early warning</li>
                <li>✓ Match score optimization</li>
              </ul>
              <Link href="/dashboard" className="block text-center bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition font-medium">Start Free Trial</Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h3 className="font-bold text-lg mb-2">Business</h3>
              <div className="text-4xl font-bold mb-4">$39<span className="text-lg text-gray-500">/mo</span></div>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>✓ Unlimited everything</li>
                <li>✓ Multi-location</li>
                <li>✓ Team management</li>
                <li>✓ CSV/PDF export</li>
                <li>✓ Priority support</li>
              </ul>
              <Link href="/dashboard" className="block text-center border border-gray-300 py-2 rounded-lg hover:bg-gray-50 transition font-medium">Contact Sales</Link>
            </div>
          </div>

          {/* Competitor comparison */}
          <div className="mt-16 max-w-3xl mx-auto">
            <h3 className="text-xl font-bold text-center mb-6">vs. the competition</h3>
            <div className="bg-white rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4">Feature</th>
                    <th className="p-4 text-emerald-600">CleanRoute</th>
                    <th className="p-4">ZenMaid</th>
                    <th className="p-4">Launch27</th>
                    <th className="p-4">Jobber</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr>
                    <td className="p-4 font-medium">Starting price</td>
                    <td className="p-4 text-center font-bold text-emerald-600">$15/mo</td>
                    <td className="p-4 text-center">$49/mo</td>
                    <td className="p-4 text-center">$75/mo</td>
                    <td className="p-4 text-center">$69/mo</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">Revenue per hour analysis</td>
                    <td className="p-4 text-center text-emerald-600">✓</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">Cleaner-customer matching</td>
                    <td className="p-4 text-center text-emerald-600">✓</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">Route efficiency scoring</td>
                    <td className="p-4 text-center text-emerald-600">✓</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center">Basic</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">Churn prediction</td>
                    <td className="p-4 text-center text-emerald-600">✓</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                    <td className="p-4 text-center text-gray-400">✗</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center max-w-3xl mx-auto px-6">
        <h2 className="text-3xl font-bold mb-4">Your cleaning business has data. Start using it.</h2>
        <p className="text-gray-600 mb-8">Free forever for solo cleaners. Upgrade when you grow.</p>
        <Link href="/dashboard" className="bg-emerald-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-emerald-700 transition">
          Get Started Free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6 text-center text-sm text-gray-500">
        <p>🧹 CleanRoute — Cleaning business intelligence. Built by <a href="https://henry-the-great.com" className="text-emerald-600 hover:underline">Henry the Great</a>.</p>
      </footer>
    </div>
  );
}
