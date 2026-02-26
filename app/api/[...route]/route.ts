import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

function err(msg: string, status = 400) {
  return json({ error: msg }, status);
}

// Parse route segments
function getRoute(req: NextRequest): string[] {
  const url = new URL(req.url);
  const parts = url.pathname.replace('/api/', '').split('/').filter(Boolean);
  return parts;
}

export async function GET(req: NextRequest) {
  const route = getRoute(req);
  const url = new URL(req.url);
  const companyId = url.searchParams.get('company_id');

  // GET /api/companies/:id
  if (route[0] === 'companies' && route[1]) {
    const { data, error } = await supabase.from('companies').select('*').eq('id', route[1]).single();
    if (error) return err(error.message, 404);
    return json(data);
  }

  // GET /api/companies/by-email?email=x
  if (route[0] === 'companies' && url.searchParams.get('email')) {
    const { data, error } = await supabase.from('companies').select('*').eq('email', url.searchParams.get('email')!).single();
    if (error) return err('Not found', 404);
    return json(data);
  }

  if (!companyId) return err('company_id required');

  // GET /api/cleaners
  if (route[0] === 'cleaners') {
    const { data } = await supabase.from('cleaners').select('*').eq('company_id', companyId).order('name');
    return json(data || []);
  }

  // GET /api/customers
  if (route[0] === 'customers') {
    const { data } = await supabase.from('customers').select('*').eq('company_id', companyId).order('name');
    return json(data || []);
  }

  // GET /api/jobs
  if (route[0] === 'jobs') {
    const { data } = await supabase.from('jobs').select('*, customers(name, address, city, zip, lat, lng), cleaners(name, hourly_rate)').eq('company_id', companyId).order('scheduled_date', { ascending: false }).limit(200);
    return json(data || []);
  }

  // GET /api/recurring
  if (route[0] === 'recurring') {
    const { data } = await supabase.from('recurring').select('*, customers(name), cleaners(name)').eq('company_id', companyId).order('created_at', { ascending: false });
    return json(data || []);
  }

  // GET /api/analytics
  if (route[0] === 'analytics') {
    return await getAnalytics(companyId);
  }

  return err('Not found', 404);
}

export async function POST(req: NextRequest) {
  const route = getRoute(req);
  const body = await req.json();

  // POST /api/companies
  if (route[0] === 'companies') {
    // Check if exists
    const { data: existing } = await supabase.from('companies').select('*').eq('email', body.email).single();
    if (existing) return json(existing);
    const { data, error } = await supabase.from('companies').insert({ name: body.name, email: body.email }).select().single();
    if (error) return err(error.message);
    return json(data, 201);
  }

  if (!body.company_id) return err('company_id required');

  // POST /api/cleaners
  if (route[0] === 'cleaners') {
    const { data, error } = await supabase.from('cleaners').insert({
      company_id: body.company_id, name: body.name, email: body.email, hourly_rate: body.hourly_rate || 0
    }).select().single();
    if (error) return err(error.message);
    return json(data, 201);
  }

  // POST /api/customers
  if (route[0] === 'customers') {
    const { data, error } = await supabase.from('customers').insert({
      company_id: body.company_id, name: body.name, email: body.email, phone: body.phone,
      address: body.address, city: body.city, zip: body.zip, lat: body.lat, lng: body.lng, notes: body.notes
    }).select().single();
    if (error) return err(error.message);
    return json(data, 201);
  }

  // POST /api/jobs
  if (route[0] === 'jobs') {
    const { data, error } = await supabase.from('jobs').insert({
      company_id: body.company_id, customer_id: body.customer_id, cleaner_id: body.cleaner_id,
      scheduled_date: body.scheduled_date, scheduled_time: body.scheduled_time,
      duration_minutes: body.duration_minutes || 120, price: body.price || 0,
      supplies_cost: body.supplies_cost || 0, drive_minutes: body.drive_minutes || 0,
      status: body.status || 'scheduled', rating: body.rating, tip: body.tip || 0, notes: body.notes
    }).select().single();
    if (error) return err(error.message);
    return json(data, 201);
  }

  // POST /api/recurring
  if (route[0] === 'recurring') {
    const { data, error } = await supabase.from('recurring').insert({
      company_id: body.company_id, customer_id: body.customer_id, cleaner_id: body.cleaner_id,
      frequency: body.frequency || 'biweekly', preferred_day: body.preferred_day,
      preferred_time: body.preferred_time, price: body.price || 0
    }).select().single();
    if (error) return err(error.message);
    return json(data, 201);
  }

  return err('Not found', 404);
}

export async function PATCH(req: NextRequest) {
  const route = getRoute(req);
  const body = await req.json();
  const id = route[1];
  if (!id) return err('ID required');

  const table = route[0];
  if (!['cleaners', 'customers', 'jobs', 'recurring'].includes(table)) return err('Invalid resource');

  const { data, error } = await supabase.from(table).update(body).eq('id', id).select().single();
  if (error) return err(error.message);
  return json(data);
}

export async function DELETE(req: NextRequest) {
  const route = getRoute(req);
  const id = route[1];
  if (!id) return err('ID required');

  const table = route[0];
  if (!['cleaners', 'customers', 'jobs', 'recurring'].includes(table)) return err('Invalid resource');

  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) return err(error.message);
  return json({ deleted: true });
}

// ==================== ANALYTICS ENGINE ====================

async function getAnalytics(companyId: string) {
  const { data: jobs } = await supabase.from('jobs').select('*, customers(name, address, city, zip, lat, lng), cleaners(name, hourly_rate)').eq('company_id', companyId).eq('status', 'completed');

  const { data: customers } = await supabase.from('customers').select('*').eq('company_id', companyId);

  const { data: cleaners } = await supabase.from('cleaners').select('*').eq('company_id', companyId).eq('active', true);

  const completedJobs = jobs || [];
  const allCustomers = customers || [];
  const allCleaners = cleaners || [];

  // 1. Revenue Per Hour Analysis (true hourly rate after drive time + supplies)
  const revenuePerHour = calculateRevenuePerHour(completedJobs, allCleaners);

  // 2. Cleaner-Customer Match Scores (best pairings by rating + tips)
  const matchScores = calculateMatchScores(completedJobs);

  // 3. Route Grouping (cluster jobs by ZIP/city to minimize drive time)
  const routeGroups = calculateRouteGroups(completedJobs, allCustomers);

  // 4. Churn Risk (customers whose booking frequency is declining)
  const churnRisk = calculateChurnRisk(completedJobs, allCustomers);

  // 5. Summary stats
  const totalRevenue = completedJobs.reduce((s, j) => s + Number(j.price || 0), 0);
  const totalTips = completedJobs.reduce((s, j) => s + Number(j.tip || 0), 0);
  const avgRating = completedJobs.filter(j => j.rating).reduce((s, j, _, a) => s + Number(j.rating) / a.length, 0);
  const totalDriveMinutes = completedJobs.reduce((s, j) => s + Number(j.drive_minutes || 0), 0);

  return json({
    summary: {
      total_jobs: completedJobs.length,
      total_revenue: totalRevenue,
      total_tips: totalTips,
      avg_rating: Math.round(avgRating * 10) / 10,
      total_drive_hours: Math.round(totalDriveMinutes / 60 * 10) / 10,
      active_customers: allCustomers.length,
      active_cleaners: allCleaners.length,
    },
    revenue_per_hour: revenuePerHour,
    match_scores: matchScores,
    route_groups: routeGroups,
    churn_risk: churnRisk,
  });
}

function calculateRevenuePerHour(jobs: any[], cleaners: any[]) {
  // Per cleaner: (total revenue - supplies) / (total work hours + drive hours)
  const cleanerMap: Record<string, { name: string, revenue: number, supplies: number, workMinutes: number, driveMinutes: number, tips: number, jobs: number }> = {};

  for (const job of jobs) {
    const cid = job.cleaner_id;
    if (!cid) continue;
    if (!cleanerMap[cid]) {
      cleanerMap[cid] = { name: job.cleaners?.name || 'Unknown', revenue: 0, supplies: 0, workMinutes: 0, driveMinutes: 0, tips: 0, jobs: 0 };
    }
    cleanerMap[cid].revenue += Number(job.price || 0);
    cleanerMap[cid].supplies += Number(job.supplies_cost || 0);
    cleanerMap[cid].workMinutes += Number(job.duration_minutes || 0);
    cleanerMap[cid].driveMinutes += Number(job.drive_minutes || 0);
    cleanerMap[cid].tips += Number(job.tip || 0);
    cleanerMap[cid].jobs++;
  }

  return Object.entries(cleanerMap).map(([id, c]) => {
    const totalHours = (c.workMinutes + c.driveMinutes) / 60;
    const netRevenue = c.revenue - c.supplies;
    const hourlyRate = totalHours > 0 ? netRevenue / totalHours : 0;
    const drivePercent = c.workMinutes > 0 ? (c.driveMinutes / (c.workMinutes + c.driveMinutes)) * 100 : 0;

    return {
      cleaner_id: id,
      name: c.name,
      jobs: c.jobs,
      gross_revenue: Math.round(c.revenue * 100) / 100,
      net_revenue: Math.round(netRevenue * 100) / 100,
      total_hours: Math.round(totalHours * 10) / 10,
      effective_hourly_rate: Math.round(hourlyRate * 100) / 100,
      drive_time_percent: Math.round(drivePercent),
      tips: Math.round(c.tips * 100) / 100,
    };
  }).sort((a, b) => b.effective_hourly_rate - a.effective_hourly_rate);
}

function calculateMatchScores(jobs: any[]) {
  // Cleaner-customer pairs scored by avg rating + tip frequency
  const pairs: Record<string, { cleaner: string, customer: string, ratings: number[], tips: number[], jobs: number }> = {};

  for (const job of jobs) {
    if (!job.cleaner_id || !job.customer_id) continue;
    const key = `${job.cleaner_id}:${job.customer_id}`;
    if (!pairs[key]) {
      pairs[key] = { cleaner: job.cleaners?.name || 'Unknown', customer: job.customers?.name || 'Unknown', ratings: [], tips: [], jobs: 0 };
    }
    pairs[key].jobs++;
    if (job.rating) pairs[key].ratings.push(Number(job.rating));
    if (job.tip > 0) pairs[key].tips.push(Number(job.tip));
  }

  return Object.entries(pairs)
    .filter(([, p]) => p.jobs >= 2) // need at least 2 visits
    .map(([, p]) => {
      const avgRating = p.ratings.length > 0 ? p.ratings.reduce((s, r) => s + r, 0) / p.ratings.length : 0;
      const tipRate = p.tips.length / p.jobs;
      const avgTip = p.tips.length > 0 ? p.tips.reduce((s, t) => s + t, 0) / p.tips.length : 0;
      // Score: weighted combo of rating (0-5) and tip rate (0-1)
      const score = (avgRating * 0.6) + (tipRate * 5 * 0.3) + (Math.min(avgTip / 20, 1) * 5 * 0.1);

      return {
        cleaner: p.cleaner,
        customer: p.customer,
        jobs: p.jobs,
        avg_rating: Math.round(avgRating * 10) / 10,
        tip_rate: Math.round(tipRate * 100),
        avg_tip: Math.round(avgTip * 100) / 100,
        match_score: Math.round(score * 10) / 10,
        recommendation: score >= 4 ? '⭐ Perfect match' : score >= 3 ? '👍 Good match' : '🔄 Consider reassigning',
      };
    })
    .sort((a, b) => b.match_score - a.match_score)
    .slice(0, 20);
}

function calculateRouteGroups(jobs: any[], customers: any[]) {
  // Group customers by ZIP code, show avg drive time per group
  const zipGroups: Record<string, { customers: string[], totalDrive: number, totalJobs: number, totalRevenue: number }> = {};

  for (const job of jobs) {
    const zip = job.customers?.zip || 'Unknown';
    if (!zipGroups[zip]) {
      zipGroups[zip] = { customers: [], totalDrive: 0, totalJobs: 0, totalRevenue: 0 };
    }
    const custName = job.customers?.name || 'Unknown';
    if (!zipGroups[zip].customers.includes(custName)) zipGroups[zip].customers.push(custName);
    zipGroups[zip].totalDrive += Number(job.drive_minutes || 0);
    zipGroups[zip].totalJobs++;
    zipGroups[zip].totalRevenue += Number(job.price || 0);
  }

  return Object.entries(zipGroups)
    .map(([zip, g]) => ({
      zone: zip,
      customer_count: g.customers.length,
      total_jobs: g.totalJobs,
      total_revenue: Math.round(g.totalRevenue * 100) / 100,
      avg_drive_minutes: g.totalJobs > 0 ? Math.round(g.totalDrive / g.totalJobs) : 0,
      revenue_per_drive_minute: g.totalDrive > 0 ? Math.round(g.totalRevenue / g.totalDrive * 100) / 100 : 0,
      efficiency: g.totalDrive > 0 ? (g.totalRevenue / g.totalDrive >= 3 ? '🟢 Efficient' : g.totalRevenue / g.totalDrive >= 1.5 ? '🟡 Moderate' : '🔴 Inefficient') : '⚪ No data',
    }))
    .sort((a, b) => b.revenue_per_drive_minute - a.revenue_per_drive_minute);
}

function calculateChurnRisk(jobs: any[], customers: any[]) {
  // Compare recent booking frequency to historical frequency
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 86400000);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 86400000);

  const customerJobs: Record<string, { name: string, recent: number, mid: number, old: number, lastJob: string, totalRevenue: number }> = {};

  for (const job of jobs) {
    const cid = job.customer_id;
    if (!cid) continue;
    if (!customerJobs[cid]) {
      customerJobs[cid] = { name: job.customers?.name || 'Unknown', recent: 0, mid: 0, old: 0, lastJob: '', totalRevenue: 0 };
    }
    const jobDate = new Date(job.scheduled_date);
    if (jobDate >= thirtyDaysAgo) customerJobs[cid].recent++;
    else if (jobDate >= sixtyDaysAgo) customerJobs[cid].mid++;
    else if (jobDate >= ninetyDaysAgo) customerJobs[cid].old++;

    if (!customerJobs[cid].lastJob || job.scheduled_date > customerJobs[cid].lastJob) {
      customerJobs[cid].lastJob = job.scheduled_date;
    }
    customerJobs[cid].totalRevenue += Number(job.price || 0);
  }

  return Object.entries(customerJobs)
    .map(([id, c]) => {
      const historical = (c.mid + c.old) / 2; // avg per 30-day period
      const trend = historical > 0 ? (c.recent - historical) / historical : 0;
      const daysSinceLastJob = Math.round((now.getTime() - new Date(c.lastJob).getTime()) / 86400000);

      let risk: string;
      let level: number;
      if (daysSinceLastJob > 60 || (historical > 0 && c.recent === 0)) {
        risk = '🔴 High Risk'; level = 3;
      } else if (trend < -0.3 || daysSinceLastJob > 35) {
        risk = '🟡 At Risk'; level = 2;
      } else {
        risk = '🟢 Healthy'; level = 1;
      }

      return {
        customer_id: id,
        name: c.name,
        recent_jobs_30d: c.recent,
        prior_avg_30d: Math.round(historical * 10) / 10,
        trend_percent: Math.round(trend * 100),
        days_since_last_job: daysSinceLastJob,
        lifetime_revenue: Math.round(c.totalRevenue * 100) / 100,
        risk,
        risk_level: level,
      };
    })
    .filter(c => c.risk_level >= 2)
    .sort((a, b) => b.risk_level - a.risk_level || b.lifetime_revenue - a.lifetime_revenue);
}
