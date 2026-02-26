'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

const API = '/api';

export default function Dashboard() {
  const [companyId, setCompanyId] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tab, setTab] = useState<'overview' | 'cleaners' | 'customers' | 'jobs' | 'analytics'>('overview');
  const [cleaners, setCleaners] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [showForm, setShowForm] = useState('');
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  // Login / Register
  const handleLogin = async () => {
    if (!companyEmail) return;
    try {
      // Try to find existing
      const res = await fetch(`${API}/companies/by-email?email=${encodeURIComponent(companyEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setCompanyId(data.id);
        setCompanyName(data.name);
        return;
      }
      // Create new
      const name = prompt('Company name:') || companyEmail.split('@')[0];
      const res2 = await fetch(`${API}/companies`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: companyEmail, name }) });
      if (res2.ok) {
        const data = await res2.json();
        setCompanyId(data.id);
        setCompanyName(data.name);
      }
    } catch (e) { console.error(e); }
  };

  const loadData = useCallback(async () => {
    if (!companyId) return;
    setLoading(true);
    const [c, cu, j, a] = await Promise.all([
      fetch(`${API}/cleaners?company_id=${companyId}`).then(r => r.json()).catch(() => []),
      fetch(`${API}/customers?company_id=${companyId}`).then(r => r.json()).catch(() => []),
      fetch(`${API}/jobs?company_id=${companyId}`).then(r => r.json()).catch(() => []),
      fetch(`${API}/analytics?company_id=${companyId}`).then(r => r.json()).catch(() => null),
    ]);
    setCleaners(c); setCustomers(cu); setJobs(j); setAnalytics(a);
    setLoading(false);
  }, [companyId]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAdd = async (resource: string) => {
    await fetch(`${API}/${resource}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, company_id: companyId }),
    });
    setShowForm('');
    setFormData({});
    loadData();
  };

  const updateJobStatus = async (id: string, status: string, extras?: any) => {
    await fetch(`${API}/jobs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ...extras }),
    });
    loadData();
  };

  if (!companyId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-sm max-w-md w-full">
          <div className="text-center mb-6">
            <span className="text-4xl">🧹</span>
            <h1 className="text-2xl font-bold mt-2">CleanRoute</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in with your business email</p>
          </div>
          <input type="email" placeholder="you@cleaning.com" value={companyEmail} onChange={e => setCompanyEmail(e.target.value)}
            className="w-full border rounded-lg p-3 mb-4" onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          <button onClick={handleLogin} className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700">Sign In / Register →</button>
          <Link href="/" className="block text-center text-sm text-gray-500 mt-4 hover:text-gray-700">← Back to homepage</Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'cleaners', label: '🧑 Cleaners' },
    { key: 'customers', label: '🏠 Customers' },
    { key: 'jobs', label: '📋 Jobs' },
    { key: 'analytics', label: '🧠 Intelligence' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xl">🧹</Link>
          <span className="font-bold">{companyName}</span>
        </div>
        <span className="text-sm text-gray-500">{companyEmail}</span>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b px-6 flex gap-1 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition ${tab === t.key ? 'border-emerald-500 text-emerald-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}

        {/* Overview */}
        {tab === 'overview' && analytics && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Business Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Jobs', value: analytics.summary?.total_jobs || 0, icon: '📋' },
                { label: 'Revenue', value: `$${(analytics.summary?.total_revenue || 0).toLocaleString()}`, icon: '💰' },
                { label: 'Tips', value: `$${(analytics.summary?.total_tips || 0).toLocaleString()}`, icon: '💵' },
                { label: 'Avg Rating', value: analytics.summary?.avg_rating || '-', icon: '⭐' },
                { label: 'Drive Hours', value: analytics.summary?.total_drive_hours || 0, icon: '🚗' },
                { label: 'Customers', value: analytics.summary?.active_customers || 0, icon: '🏠' },
                { label: 'Cleaners', value: analytics.summary?.active_cleaners || 0, icon: '🧑' },
                { label: 'At-Risk', value: analytics.churn_risk?.length || 0, icon: '⚠️' },
              ].map((s, i) => (
                <div key={i} className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-2xl font-bold">{s.value}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Quick churn alerts */}
            {analytics.churn_risk?.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
                <h3 className="font-bold text-lg mb-3">⚠️ Customer Churn Alerts</h3>
                {analytics.churn_risk.slice(0, 5).map((c: any, i: number) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-amber-100 last:border-0">
                    <div>
                      <span className="font-medium">{c.name}</span>
                      <span className="text-sm text-gray-500 ml-2">— {c.days_since_last_job} days since last job</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">${c.lifetime_revenue} lifetime</span>
                      <span className="text-sm">{c.risk}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'overview' && !analytics && !loading && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🧹</div>
            <h2 className="text-2xl font-bold mb-2">Welcome to CleanRoute!</h2>
            <p className="text-gray-500 mb-6">Add your cleaners, customers, and jobs to unlock intelligence.</p>
            <div className="flex gap-4 justify-center">
              <button onClick={() => { setTab('cleaners'); setShowForm('cleaners'); }} className="bg-emerald-600 text-white px-6 py-2 rounded-lg">+ Add Cleaner</button>
              <button onClick={() => { setTab('customers'); setShowForm('customers'); }} className="border px-6 py-2 rounded-lg">+ Add Customer</button>
            </div>
          </div>
        )}

        {/* Cleaners */}
        {tab === 'cleaners' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Cleaners ({cleaners.length})</h2>
              <button onClick={() => setShowForm(showForm === 'cleaners' ? '' : 'cleaners')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm">+ Add Cleaner</button>
            </div>
            {showForm === 'cleaners' && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input placeholder="Name *" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  <input placeholder="Email" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, email: e.target.value })} />
                  <input placeholder="Hourly rate ($)" type="number" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, hourly_rate: Number(e.target.value) })} />
                </div>
                <button onClick={() => handleAdd('cleaners')} className="mt-4 bg-emerald-600 text-white px-6 py-2 rounded-lg">Save Cleaner</button>
              </div>
            )}
            <div className="space-y-3">
              {cleaners.map(c => (
                <div key={c.id} className="bg-white rounded-xl p-4 shadow-sm flex justify-between items-center">
                  <div>
                    <span className="font-medium">{c.name}</span>
                    {c.email && <span className="text-sm text-gray-500 ml-2">{c.email}</span>}
                  </div>
                  <span className="text-sm text-gray-500">${c.hourly_rate}/hr</span>
                </div>
              ))}
              {cleaners.length === 0 && <p className="text-center text-gray-500 py-8">No cleaners yet. Add your first one!</p>}
            </div>
          </div>
        )}

        {/* Customers */}
        {tab === 'customers' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Customers ({customers.length})</h2>
              <button onClick={() => setShowForm(showForm === 'customers' ? '' : 'customers')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm">+ Add Customer</button>
            </div>
            {showForm === 'customers' && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input placeholder="Name *" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  <input placeholder="Email" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, email: e.target.value })} />
                  <input placeholder="Phone" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                  <input placeholder="Address" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, address: e.target.value })} />
                  <input placeholder="City" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, city: e.target.value })} />
                  <input placeholder="ZIP code" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, zip: e.target.value })} />
                </div>
                <textarea placeholder="Notes" className="border rounded-lg p-3 w-full mt-4" onChange={e => setFormData({ ...formData, notes: e.target.value })} />
                <button onClick={() => handleAdd('customers')} className="mt-4 bg-emerald-600 text-white px-6 py-2 rounded-lg">Save Customer</button>
              </div>
            )}
            <div className="space-y-3">
              {customers.map(c => (
                <div key={c.id} className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{c.name}</span>
                      {c.phone && <span className="text-sm text-gray-500 ml-2">{c.phone}</span>}
                    </div>
                    <span className="text-sm text-gray-500">{c.zip || ''}</span>
                  </div>
                  {c.address && <div className="text-sm text-gray-500 mt-1">{c.address}, {c.city} {c.zip}</div>}
                </div>
              ))}
              {customers.length === 0 && <p className="text-center text-gray-500 py-8">No customers yet.</p>}
            </div>
          </div>
        )}

        {/* Jobs */}
        {tab === 'jobs' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Jobs ({jobs.length})</h2>
              <button onClick={() => setShowForm(showForm === 'jobs' ? '' : 'jobs')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm">+ New Job</button>
            </div>
            {showForm === 'jobs' && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, customer_id: e.target.value })}>
                    <option value="">Select Customer *</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <select className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, cleaner_id: e.target.value })}>
                    <option value="">Select Cleaner *</option>
                    {cleaners.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input type="date" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, scheduled_date: e.target.value })} />
                  <input type="time" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, scheduled_time: e.target.value })} />
                  <input placeholder="Duration (min)" type="number" defaultValue={120} className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, duration_minutes: Number(e.target.value) })} />
                  <input placeholder="Price ($)" type="number" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} />
                  <input placeholder="Supplies cost ($)" type="number" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, supplies_cost: Number(e.target.value) })} />
                  <input placeholder="Drive time (min)" type="number" className="border rounded-lg p-3" onChange={e => setFormData({ ...formData, drive_minutes: Number(e.target.value) })} />
                </div>
                <button onClick={() => handleAdd('jobs')} className="mt-4 bg-emerald-600 text-white px-6 py-2 rounded-lg">Create Job</button>
              </div>
            )}
            <div className="space-y-3">
              {jobs.map(j => (
                <div key={j.id} className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{j.customers?.name || 'Unknown'}</span>
                      <span className="text-sm text-gray-500 ml-2">→ {j.cleaners?.name || 'Unassigned'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">${j.price}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${j.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : j.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {j.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 mt-1 flex gap-4">
                    <span>📅 {j.scheduled_date}</span>
                    {j.scheduled_time && <span>🕐 {j.scheduled_time}</span>}
                    <span>⏱ {j.duration_minutes}min</span>
                    {j.drive_minutes > 0 && <span>🚗 {j.drive_minutes}min drive</span>}
                    {j.rating && <span>⭐ {j.rating}</span>}
                    {j.tip > 0 && <span>💵 ${j.tip} tip</span>}
                  </div>
                  {j.status === 'scheduled' && (
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => updateJobStatus(j.id, 'completed')} className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full hover:bg-emerald-200">✓ Complete</button>
                      <button onClick={() => {
                        const rating = prompt('Rating (1-5)?');
                        const tip = prompt('Tip amount ($)?');
                        updateJobStatus(j.id, 'completed', { rating: rating ? Number(rating) : null, tip: tip ? Number(tip) : 0 });
                      }} className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200">✓ Complete w/ Rating</button>
                      <button onClick={() => updateJobStatus(j.id, 'cancelled')} className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200">✗ Cancel</button>
                    </div>
                  )}
                </div>
              ))}
              {jobs.length === 0 && <p className="text-center text-gray-500 py-8">No jobs yet. Create your first one!</p>}
            </div>
          </div>
        )}

        {/* Analytics / Intelligence */}
        {tab === 'analytics' && analytics && (
          <div>
            <h2 className="text-2xl font-bold mb-6">🧠 Business Intelligence</h2>

            {/* Revenue Per Hour */}
            {analytics.revenue_per_hour?.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <h3 className="font-bold text-lg mb-4">💰 True Revenue Per Hour</h3>
                <p className="text-sm text-gray-500 mb-4">Effective hourly rate after drive time and supplies. Higher = more profitable.</p>
                <div className="space-y-3">
                  {analytics.revenue_per_hour.map((c: any, i: number) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-32 font-medium truncate">{c.name}</div>
                      <div className="flex-1">
                        <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full flex items-center px-2 text-xs text-white font-bold"
                            style={{ width: `${Math.min((c.effective_hourly_rate / (analytics.revenue_per_hour[0]?.effective_hourly_rate || 1)) * 100, 100)}%` }}>
                            ${c.effective_hourly_rate}/hr
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500 w-40 text-right">
                        {c.jobs} jobs · {c.drive_time_percent}% driving
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Match Scores */}
            {analytics.match_scores?.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <h3 className="font-bold text-lg mb-4">⭐ Cleaner-Customer Match Scores</h3>
                <p className="text-sm text-gray-500 mb-4">Best pairings based on ratings and tips. Assign the right cleaner to each home.</p>
                <div className="space-y-2">
                  {analytics.match_scores.map((m: any, i: number) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <span className="font-medium">{m.cleaner}</span>
                        <span className="text-gray-400 mx-2">→</span>
                        <span>{m.customer}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span>⭐ {m.avg_rating}</span>
                        <span>💵 {m.tip_rate}% tip</span>
                        <span className="font-medium">{m.recommendation}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Route Groups */}
            {analytics.route_groups?.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <h3 className="font-bold text-lg mb-4">🗺️ Route Zone Efficiency</h3>
                <p className="text-sm text-gray-500 mb-4">Revenue per drive minute by zone. Drop inefficient zones, double down on profitable ones.</p>
                <div className="space-y-2">
                  {analytics.route_groups.map((r: any, i: number) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <span className="font-medium">ZIP {r.zone}</span>
                        <span className="text-sm text-gray-500 ml-2">({r.customer_count} customers)</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span>${r.total_revenue} revenue</span>
                        <span>{r.avg_drive_minutes}min avg drive</span>
                        <span className="font-medium">${r.revenue_per_drive_minute}/drive-min</span>
                        <span>{r.efficiency}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Churn Risk */}
            {analytics.churn_risk?.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                <h3 className="font-bold text-lg mb-4">⚠️ Churn Early Warning</h3>
                <p className="text-sm text-gray-500 mb-4">Customers whose booking frequency is declining. Reach out before they leave.</p>
                <div className="space-y-2">
                  {analytics.churn_risk.map((c: any, i: number) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <span className="font-medium">{c.name}</span>
                        <span className="text-sm text-gray-500 ml-2">{c.risk}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span>{c.recent_jobs_30d} jobs last 30d (was {c.prior_avg_30d}/mo)</span>
                        <span className={c.trend_percent < 0 ? 'text-red-600' : 'text-emerald-600'}>{c.trend_percent > 0 ? '+' : ''}{c.trend_percent}%</span>
                        <span>${c.lifetime_revenue} lifetime</span>
                        <span>{c.days_since_last_job}d ago</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!analytics.revenue_per_hour?.length && !analytics.match_scores?.length && !analytics.route_groups?.length && !analytics.churn_risk?.length && (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🧠</div>
                <h3 className="text-xl font-bold mb-2">Intelligence unlocks with data</h3>
                <p className="text-gray-500">Complete a few jobs with ratings and tips to see insights appear here.</p>
              </div>
            )}
          </div>
        )}

        {tab === 'analytics' && !analytics && !loading && (
          <div className="text-center py-16 text-gray-500">No analytics data yet. Complete some jobs first!</div>
        )}
      </div>
    </div>
  );
}
