import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Button,
  Card,
  Navbar,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatReadableDateTime } from '../utils/listings.js';

const STATUS_COLORS = {
  Active: '#059669',
  Claimed: '#0284c7',
  Collected: '#0d9488',
};

function shortenCategory(category) {
  if (category === 'Fruits and Vegetables') return 'Produce';
  if (category === 'Packaged Food') return 'Packaged';
  return category;
}

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  const heading = label || entry.name || entry.payload?.category;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg shadow-slate-900/10">
      <p className="font-semibold text-slate-900">{heading}</p>
      <p className="mt-0.5 text-slate-600">
        Listings: <span className="font-bold text-emerald-700">{entry.value}</span>
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isDonor = user?.role === 'donor';

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, listingsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/listings'),
      ]);

      const statsData = await statsRes.json().catch(() => null);
      if (!statsRes.ok || !statsData) {
        throw new Error(statsData?.error || 'Failed to load dashboard statistics.');
      }

      const listingsData = listingsRes.ok
        ? await listingsRes.json().catch(() => [])
        : [];

      setStats(statsData);
      setRecentListings(Array.isArray(listingsData) ? listingsData : []);
    } catch (err) {
      const msg = err.message || 'Unable to load dashboard.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const categoryChartData = useMemo(() => {
    if (!stats?.listingsPerCategory) return [];
    return stats.listingsPerCategory.map((item) => ({
      ...item,
      shortName: shortenCategory(item.category),
    }));
  }, [stats]);

  const statusChartData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Active', value: stats.activeListings ?? 0 },
      { name: 'Claimed', value: stats.claimedCount ?? 0 },
      { name: 'Collected', value: stats.collectedCount ?? 0 },
    ].filter((item) => item.value > 0);
  }, [stats]);

  const totalListings = useMemo(() => {
    if (!stats) return 0;
    return (
      (stats.activeListings ?? 0) +
      (stats.claimedCount ?? 0) +
      (stats.collectedCount ?? 0)
    );
  }, [stats]);

  const recentActivity = useMemo(() => {
    return [...recentListings]
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 6);
  }, [recentListings]);

  const statCards = [
    {
      label: 'Meals Saved',
      value: stats?.totalMealsSaved ?? 0,
      helper: 'From collected pickups',
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      valueClass: 'text-emerald-700',
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
        />
      ),
    },
    {
      label: 'Active Listings',
      value: stats?.activeListings ?? 0,
      helper: 'Available to claim now',
      accent: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      valueClass: 'text-slate-950',
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z"
        />
      ),
    },
    {
      label: 'Claimed',
      value: stats?.claimedCount ?? 0,
      helper: 'Awaiting collection',
      accent: 'text-sky-700 bg-sky-50 border-sky-200',
      valueClass: 'text-sky-700',
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      ),
    },
    {
      label: 'Collected',
      value: stats?.collectedCount ?? 0,
      helper: 'Completed handoffs',
      accent: 'text-teal-700 bg-teal-50 border-teal-200',
      valueClass: 'text-teal-700',
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Impact Dashboard
              </h1>
              <StatusBadge
                status={isDonor ? 'available' : 'claimed'}
                label={isDonor ? 'Donor View' : 'Receiver View'}
                showDot={false}
              />
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Signed in as <span className="font-semibold text-slate-800">{user?.name}</span>
              {user?.area ? ` · ${user.area}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={loadDashboard} disabled={loading}>
              Refresh Stats
            </Button>
            {isDonor ? (
              <Button variant="primary" size="sm" to="/my-listings">
                Manage My Listings
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" to="/my-claims">
                  My Claims
                </Button>
                <Button variant="primary" size="sm" to="/browse">
                  Browse Food
                </Button>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <Card className="mt-8 flex flex-col items-center justify-center gap-3 py-24">
            <Spinner size="lg" label="Loading dashboard analytics" />
            <p className="text-sm text-slate-500">Loading FoodBridge impact metrics...</p>
          </Card>
        ) : error ? (
          <Card className="mt-8 flex flex-col items-center justify-center gap-4 py-16 text-center">
            <p className="text-base font-semibold text-rose-700">{error}</p>
            <Button variant="primary" onClick={loadDashboard}>
              Try Again
            </Button>
          </Card>
        ) : (
          <>
            {/* 4 Stat Cards */}
            <section aria-label="Key metrics" className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((card) => (
                <Card key={card.label} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {card.label}
                    </p>
                    <p className={`mt-2 text-3xl font-extrabold tracking-tight ${card.valueClass}`}>
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{card.helper}</p>
                  </div>
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="h-5 w-5"
                    >
                      {card.icon}
                    </svg>
                  </span>
                </Card>
              ))}
            </section>

            {/* Charts Grid */}
            <section
              aria-label="Analytics charts"
              className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Bar Chart: Listings per Category */}
              <Card className="lg:col-span-7">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">
                      Listings per Category
                    </h2>
                    <p className="text-xs text-slate-500">
                      Distribution of all surplus batches across food types
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {totalListings} total
                  </span>
                </div>

                {categoryChartData.length === 0 ? (
                  <p className="py-16 text-center text-sm text-slate-500">
                    No category data available yet.
                  </p>
                ) : (
                  <figure>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={categoryChartData}
                          margin={{ top: 10, right: 12, left: -16, bottom: 8 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis
                            dataKey="shortName"
                            tick={{ fill: '#475569', fontSize: 12 }}
                            axisLine={{ stroke: '#cbd5e1' }}
                            tickLine={false}
                          />
                          <YAxis
                            allowDecimals={false}
                            tick={{ fill: '#475569', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            content={<CustomChartTooltip />}
                            cursor={{ fill: '#f1f5f9' }}
                          />
                          <Bar
                            dataKey="count"
                            name="Listings"
                            fill="#059669"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={48}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <figcaption className="visually-hidden">
                      Bar chart showing food listing counts per category.
                    </figcaption>
                  </figure>
                )}
              </Card>

              {/* Pie Chart: Status Distribution */}
              <Card className="lg:col-span-5">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-slate-950">
                    Status Distribution
                  </h2>
                  <p className="text-xs text-slate-500">
                    Breakdown of active, claimed, and collected listings
                  </p>
                </div>

                {statusChartData.length === 0 ? (
                  <p className="py-16 text-center text-sm text-slate-500">
                    No listing status data available yet.
                  </p>
                ) : (
                  <figure>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="46%"
                            innerRadius={58}
                            outerRadius={90}
                            paddingAngle={3}
                          >
                            {statusChartData.map((entry) => (
                              <Cell
                                key={entry.name}
                                fill={STATUS_COLORS[entry.name] || '#059669'}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomChartTooltip />} />
                          <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value) => (
                              <span className="text-xs font-medium text-slate-700">
                                {value}
                              </span>
                            )}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <figcaption className="visually-hidden">
                      Pie chart showing the proportion of active, claimed, and collected food listings.
                    </figcaption>
                  </figure>
                )}
              </Card>
            </section>

            {/* Recent Activity List */}
            <section aria-label="Recent activity" className="mt-8">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">
                      Recent Activity
                    </h2>
                    <p className="text-xs text-slate-500">
                      Latest surplus food postings, claims, and completed pickups
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    to={isDonor ? '/my-listings' : '/browse'}
                  >
                    {isDonor ? 'View My Listings →' : 'Browse All →'}
                  </Button>
                </div>

                {recentActivity.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    No recent activity recorded yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {recentActivity.map((item) => {
                      const actionSummary =
                        item.status === 'collected'
                          ? `${item.claimed_by_name || 'Receiver'} collected from ${item.donor_name}`
                          : item.status === 'claimed'
                            ? `${item.claimed_by_name || 'Receiver'} claimed from ${item.donor_name}`
                            : `${item.donor_name} posted in ${item.area}`;

                      return (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <span
                              aria-hidden="true"
                              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                                item.status === 'collected'
                                  ? 'bg-teal-600'
                                  : item.status === 'claimed'
                                    ? 'bg-sky-600'
                                    : 'bg-emerald-600'
                              }`}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {item.title}{' '}
                                <span className="font-normal text-slate-500">
                                  ({item.quantity})
                                </span>
                              </p>
                              <p className="mt-0.5 text-xs text-slate-600">
                                {actionSummary} · {item.category}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-3">
                            <span className="hidden text-xs text-slate-400 sm:inline">
                              {formatReadableDateTime(item.created_at)}
                            </span>
                            <StatusBadge status={item.status} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
