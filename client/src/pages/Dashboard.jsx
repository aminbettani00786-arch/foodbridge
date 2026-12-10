import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  RefreshCw,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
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
  AppShell,
  Button,
  Card,
  CountUpNumber,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatReadableDateTime } from '../utils/listings.js';

const STATUS_COLORS = {
  Active: '#4C9A57',
  Claimed: '#F2A33A',
  Collected: '#1F3D2B',
};

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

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
    <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] px-3.5 py-2.5 text-xs shadow-editorial-lg">
      <p className="font-display font-semibold text-[#1B1B18]">{heading}</p>
      <p className="mt-0.5 text-[#57564E]">
        Listings: <span className="font-bold text-[#1F3D2B]">{entry.value}</span>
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
      accent: 'text-[#1F3D2B] bg-[#4C9A57]/15 border-[#4C9A57]/30',
      valueClass: 'text-[#1F3D2B]',
      Icon: UtensilsCrossed,
    },
    {
      label: 'Active Listings',
      value: stats?.activeListings ?? 0,
      helper: 'Available to claim now',
      accent: 'text-[#1F3D2B] bg-[#F3EBDA] border-[#DFD4BC]',
      valueClass: 'text-[#1B1B18]',
      Icon: Store,
    },
    {
      label: 'Claimed',
      value: stats?.claimedCount ?? 0,
      helper: 'Awaiting collection',
      accent: 'text-[#8A5408] bg-[#F2A33A]/20 border-[#F2A33A]/45',
      valueClass: 'text-[#8A5408]',
      Icon: BookmarkCheck,
    },
    {
      label: 'Collected',
      value: stats?.collectedCount ?? 0,
      helper: 'Completed handoffs',
      accent: 'text-[#FAF5EA] bg-[#1F3D2B] border-[#1F3D2B]',
      valueClass: 'text-[#1F3D2B]',
      Icon: CheckCircle2,
    },
  ];

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
            {isDonor ? 'Donor Impact' : 'Receiver Impact'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
            {getTimeGreeting()}, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-[#57564E]">
            {user?.area ? `Operating in ${user.area} · ` : ''}
            Here is how FoodBridge surplus is moving across neighborhoods today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={loadDashboard} disabled={loading}>
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
            Refresh
          </Button>
          {isDonor ? (
            <Button variant="primary" size="sm" to="/my-listings">
              Manage My Listings
            </Button>
          ) : (
            <Button variant="primary" size="sm" to="/browse">
              Browse Food
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <Card className="mt-8 flex flex-col items-center justify-center gap-3 py-24">
          <Spinner size="lg" label="Loading dashboard analytics" />
          <p className="text-sm text-[#57564E]">Loading FoodBridge impact metrics...</p>
        </Card>
      ) : error ? (
        <Card className="mt-8 flex flex-col items-center justify-center gap-4 py-16 text-center">
          <p className="text-base font-semibold text-[#B83B17]">{error}</p>
          <Button variant="primary" onClick={loadDashboard}>
            Try Again
          </Button>
        </Card>
      ) : (
        <>
          <section
            aria-label="Key metrics"
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {statCards.map((card) => {
              const Icon = card.Icon;
              return (
                <Card key={card.label} hoverable className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#57564E]">
                      {card.label}
                    </p>
                    <p className={`mt-2 font-display text-3xl font-bold tracking-tight ${card.valueClass}`}>
                      <CountUpNumber target={card.value} />
                    </p>
                    <p className="mt-1 text-xs text-[#57564E]">{card.helper}</p>
                  </div>
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${card.accent}`}
                  >
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                </Card>
              );
            })}
          </section>

          <section
            aria-label="Analytics charts"
            className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <Card className="lg:col-span-7">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1B1B18]">
                    Listings per Category
                  </h2>
                  <p className="text-xs text-[#57564E]">
                    Distribution of all surplus batches across food types
                  </p>
                </div>
                <span className="rounded-xl bg-[#F3EBDA] px-3 py-1 text-xs font-semibold text-[#1F3D2B]">
                  {totalListings} total
                </span>
              </div>

              {categoryChartData.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#57564E]">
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
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" vertical={false} />
                        <XAxis
                          dataKey="shortName"
                          tick={{ fill: '#57564E', fontSize: 12 }}
                          axisLine={{ stroke: '#D8D0BE' }}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: '#57564E', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          content={<CustomChartTooltip />}
                          cursor={{ fill: '#F3EBDA', opacity: 0.6 }}
                        />
                        <Bar
                          dataKey="count"
                          name="Listings"
                          fill="#1F3D2B"
                          radius={[10, 10, 0, 0]}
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

            <Card className="lg:col-span-5">
              <div className="mb-4">
                <h2 className="font-display text-xl font-semibold text-[#1B1B18]">
                  Status Distribution
                </h2>
                <p className="text-xs text-[#57564E]">
                  Proportion of active, claimed, and collected listings
                </p>
              </div>

              {statusChartData.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#57564E]">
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
                              fill={STATUS_COLORS[entry.name] || '#4C9A57'}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomChartTooltip />} />
                        <Legend
                          verticalAlign="bottom"
                          height={36}
                          formatter={(value) => (
                            <span className="text-xs font-medium text-[#1B1B18]">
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

          {/* Recent Activity Timeline */}
          <section aria-label="Recent activity" className="mt-8">
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] pb-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1B1B18]">
                    Recent Activity Timeline
                  </h2>
                  <p className="text-xs text-[#57564E]">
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
                <p className="py-10 text-center text-sm text-[#57564E]">
                  No recent activity recorded yet.
                </p>
              ) : (
                <ol className="relative mt-6 ml-3 space-y-6 border-l-2 border-[#E5DEC9] pl-6">
                  {recentActivity.map((item) => {
                    const actionSummary =
                      item.status === 'collected'
                        ? `${item.claimed_by_name || 'Receiver'} collected from ${item.donor_name}`
                        : item.status === 'claimed'
                          ? `${item.claimed_by_name || 'Receiver'} claimed from ${item.donor_name}`
                          : `${item.donor_name} posted in ${item.area}`;

                    const markerColor =
                      item.status === 'collected'
                        ? 'bg-[#1F3D2B] ring-[#FAF5EA]'
                        : item.status === 'claimed'
                          ? 'bg-[#F2A33A] ring-[#FAF5EA]'
                          : 'bg-[#4C9A57] ring-[#FAF5EA]';

                    return (
                      <li key={item.id} className="relative flex flex-wrap items-start justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className={`absolute top-1.5 -left-[31px] h-3.5 w-3.5 rounded-full ring-4 ${markerColor}`}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1B1B18]">
                            {item.title}{' '}
                            <span className="font-normal text-[#57564E]">
                              ({item.quantity})
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[#57564E]">
                            {actionSummary} · {item.category}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="text-xs text-[#6E6C62]">
                            {formatReadableDateTime(item.created_at)}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Card>
          </section>
        </>
      )}
    </AppShell>
  );
}
