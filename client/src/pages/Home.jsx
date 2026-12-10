import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  FoodBridgeLogo,
  Navbar,
  Spinner,
  StatusBadge,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';

const WASTE_STATS = [
  {
    value: '~30%',
    label: 'Global food supply lost or wasted',
    detail:
      'Roughly one-third of food produced worldwide never reaches a plate due to last-mile coordination gaps.',
  },
  {
    value: '1.05B',
    label: 'Tonnes discarded every year',
    detail:
      'Restaurants, bakeries, and grocers face daily surplus when demand fluctuates faster than inventory.',
  },
  {
    value: '8–10%',
    label: 'Of global greenhouse emissions',
    detail:
      'Edible food sent to landfills decomposes into methane, accelerating climate impact unnecessarily.',
  },
  {
    value: '< 2 hrs',
    label: 'Critical rescue window',
    detail:
      'Freshly prepared meals and baked goods lose viability quickly without real-time local matching.',
  },
];

const FEATURES = [
  {
    title: 'Urgency-First Dispatch',
    description:
      'Listings under 2 hours are automatically flagged as urgent and ranked at the top so perishable food moves first.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z"
      />
    ),
  },
  {
    title: 'One-Click Atomic Claims',
    description:
      'Verified community receivers lock a surplus batch in one tap, preventing double-bookings and wasted courier trips.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
    ),
  },
  {
    title: 'Area & Category Filters',
    description:
      'Search instantly across Cooked Meals, Bakery, Produce, Packaged Food, and Dairy filtered by neighborhood.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
      />
    ),
  },
  {
    title: 'Verified Pickup Lifecycle',
    description:
      'Every donation moves cleanly from Available to Claimed to Collected so donors and kitchens stay aligned.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
      />
    ),
  },
  {
    title: 'Role-Tailored Workspaces',
    description:
      'Streamlined dashboards give donors fast posting tools and give receivers a clear queue of active claims.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6Zm9.75 0a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25Zm9.75 0a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"
      />
    ),
  },
  {
    title: 'Live Impact Analytics',
    description:
      'Track total meals rescued, active pickups, and category distribution in real time for community reporting.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"
      />
    ),
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    role: 'For Donors',
    title: 'List surplus in 30 seconds',
    description:
      'Restaurants, bakeries, and markets enter food title, category, quantity, pickup neighborhood, and expiry window.',
  },
  {
    step: '02',
    role: 'For Receivers',
    title: 'Browse & claim nearby batches',
    description:
      'Shelters and food pantries see urgency-sorted food listings in their area and reserve pickups with a single click.',
  },
  {
    step: '03',
    role: 'Verified Handoff',
    title: 'Collect & log meals saved',
    description:
      'Pickup teams collect before expiry, donors confirm handoff, and FoodBridge updates live community impact metrics.',
  },
];

const FALLBACK_FEED = [
  {
    id: 1,
    title: 'Roasted Vegetable Pasta Trays',
    donor_name: 'Green Hearth Bistro',
    area: 'Downtown',
    quantity: '18 portions',
    urgency: 'urgent',
  },
  {
    id: 2,
    title: 'Assorted Sourdough & Baguettes',
    donor_name: 'Golden Crust Bakery',
    area: 'Midtown',
    quantity: '25 pieces',
    urgency: 'soon',
  },
  {
    id: 3,
    title: 'Organic Whole Milk Cartons (1L)',
    donor_name: 'Harbor Fresh Market',
    area: 'Harbor District',
    quantity: '24 cartons',
    urgency: 'fresh',
  },
];

function formatTimeLeft(expiryTime) {
  const diffMs = Date.parse(expiryTime) - Date.now();
  if (Number.isNaN(diffMs)) return null;
  if (diffMs <= 0) return 'Expired';
  const totalMinutes = Math.round(diffMs / 60000);
  if (totalMinutes < 60) return `${totalMinutes}m left`;
  const hours = Math.round(totalMinutes / 60);
  return `${hours}h left`;
}

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const [serverOnline, setServerOnline] = useState(null);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({
    totalMealsSaved: 46,
    activeListings: 15,
    claimedCount: 3,
    collectedCount: 2,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadLiveSnapshot() {
      try {
        const [healthRes, statsRes, listingsRes] = await Promise.all([
          fetch('/api/health', { signal: controller.signal }),
          fetch('/api/stats', { signal: controller.signal }),
          fetch('/api/listings?status=available', { signal: controller.signal }),
        ]);

        setServerOnline(healthRes.ok);

        if (statsRes.ok) {
          setStats(await statsRes.json());
        }

        if (listingsRes.ok) {
          setListings(await listingsRes.json());
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        setServerOnline(false);
      } finally {
        setLoadingFeed(false);
      }
    }

    loadLiveSnapshot();
    return () => controller.abort();
  }, []);

  const donateTarget = isAuthenticated
    ? user?.role === 'donor'
      ? '/my-listings'
      : '/dashboard'
    : '/signup?role=donor';

  const findTarget = isAuthenticated
    ? user?.role === 'receiver'
      ? '/browse'
      : '/dashboard'
    : '/signup?role=receiver';

  const previewListings = listings.length > 0 ? listings.slice(0, 3) : FALLBACK_FEED;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/75 via-white to-white pt-14 pb-20 sm:pt-20 sm:pb-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl"
          >
            <div className="mx-auto h-72 w-[48rem] rounded-full bg-gradient-to-tr from-emerald-200/50 via-teal-100/40 to-emerald-100/20 opacity-80" />
          </div>

          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <div className="lg:col-span-6">
              <div className="mb-5 flex flex-wrap items-center gap-2.5">
                <StatusBadge
                  status={serverOnline === false ? 'warning' : 'available'}
                  label={
                    serverOnline === null
                      ? 'Connecting to live network...'
                      : serverOnline
                        ? 'Live Surplus Rescue Network'
                        : 'Surplus Food Rescue Platform'
                  }
                />
                <span className="text-xs font-medium text-slate-500">
                  For donors, kitchens &amp; shelters
                </span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                Turn surplus food into{' '}
                <span className="text-emerald-700">timely community meals.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                FoodBridge connects restaurants, bakeries, and grocers with nearby
                charities in real time—prioritizing urgent pickups so fresh food
                feeds people instead of filling landfills.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button variant="primary" size="lg" to={donateTarget}>
                  Donate Food
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </Button>
                <Button variant="outline" size="lg" to={findTarget}>
                  Find Food
                </Button>
              </div>

              <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200/80 pt-7">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Meals Saved
                  </dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                    {stats.totalMealsSaved}+
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Active Surplus
                  </dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight text-emerald-700">
                    {stats.activeListings}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Avg. Match
                  </dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                    &lt; 15 min
                  </dd>
                </div>
              </dl>
            </div>

            {/* Live Dispatch Preview Card */}
            <div className="lg:col-span-6">
              <Card
                variant="elevated"
                padding="none"
                className="overflow-hidden border-slate-200/90"
              >
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500"
                    />
                    <span className="text-sm font-semibold text-slate-900">
                      Live Surplus Dispatch
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    Sorted by urgency
                  </span>
                </div>

                <div className="divide-y divide-slate-100 px-6 py-2">
                  {loadingFeed ? (
                    <div className="flex items-center justify-center gap-3 py-14 text-sm text-slate-500">
                      <Spinner size="sm" label="Loading live listings" />
                      <span>Loading live surplus feed...</span>
                    </div>
                  ) : (
                    previewListings.map((item) => {
                      const timeLeft = item.expiry_time
                        ? formatTimeLeft(item.expiry_time)
                        : null;
                      return (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-4 py-4"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.donor_name ?? 'Verified Donor'} · {item.area} ·{' '}
                              <span className="font-medium text-slate-700">
                                {item.quantity}
                              </span>
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <StatusBadge status={item.urgency || 'fresh'} />
                            {timeLeft ? (
                              <span className="text-[11px] font-medium text-slate-500">
                                {timeLeft}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-emerald-100 bg-emerald-50/60 px-6 py-3.5">
                  <p className="text-xs font-medium text-emerald-900">
                    {stats.claimedCount} claimed in transit · {stats.collectedCount}{' '}
                    collected today
                  </p>
                  <Link
                    to={findTarget}
                    className="text-xs font-semibold text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    Browse all →
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section
          id="problem"
          className="bg-emerald-950 py-20 text-white sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                The Problem
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Edible food shouldn&apos;t spoil in backrooms while neighbors go
                without.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-emerald-100/80 sm:text-lg">
                Food waste isn&apos;t a supply shortage—it&apos;s a timing and
                visibility problem. Without a fast, structured channel, kitchens
                discard safe surplus at closing time while nearby pantries remain
                unaware.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WASTE_STATS.map((stat) => (
                <Card
                  key={stat.label}
                  variant="dark"
                  className="bg-emerald-900/45 border-emerald-800/80"
                >
                  <p className="text-3xl font-extrabold tracking-tight text-emerald-300 sm:text-4xl">
                    {stat.value}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-white">
                    {stat.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-100/75">
                    {stat.detail}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Platform Capabilities
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Built for speed when freshness matters most.
              </h2>
              <p className="mt-4 text-base text-slate-600 sm:text-lg">
                Every workflow in FoodBridge is designed to get safe, surplus
                inventory claimed and picked up before the clock runs out.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <Card key={feature.title} hoverable className="flex flex-col">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="h-6 w-6"
                    >
                      {feature.icon}
                    </svg>
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-950">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Step How It Works */}
        <section
          id="how-it-works"
          className="border-y border-emerald-100 bg-emerald-50/50 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                How It Works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                From surplus kitchen tray to community table in three steps.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <Card key={item.step} className="relative flex flex-col bg-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-2xl font-bold text-emerald-700">
                      {item.step}
                    </span>
                    <StatusBadge status="available" label={item.role} showDot={false} />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Card
              variant="tinted"
              padding="lg"
              className="flex flex-col items-start justify-between gap-8 border-emerald-200 sm:flex-row sm:items-center"
            >
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold tracking-tight text-emerald-950 sm:text-3xl">
                  Ready to rescue surplus food in your neighborhood?
                </h2>
                <p className="mt-2 text-base text-emerald-900/80">
                  Join local restaurants, bakeries, and community pantries already
                  moving fresh meals through FoodBridge.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Button variant="primary" size="lg" to={donateTarget}>
                  Donate Food
                </Button>
                <Button variant="outline" size="lg" to={findTarget}>
                  Find Food
                </Button>
              </div>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5 text-white">
                <FoodBridgeLogo className="h-8 w-8" />
                <span className="text-lg font-bold tracking-tight">
                  Food<span className="text-emerald-400">Bridge</span>
                </span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                Connecting surplus commercial food with verified community kitchens
                and shelters before quality expires.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                  Platform
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <a href="#problem" className="hover:text-emerald-400">
                      The Problem
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-emerald-400">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#how-it-works" className="hover:text-emerald-400">
                      How It Works
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                  Categories
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                  <li>Cooked Meals</li>
                  <li>Bakery</li>
                  <li>Fruits &amp; Vegetables</li>
                  <li>Packaged &amp; Dairy</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                  Account
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link to="/login" className="hover:text-emerald-400">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="hover:text-emerald-400">
                      Sign up
                    </Link>
                  </li>
                  <li>
                    <Link to={donateTarget} className="hover:text-emerald-400">
                      Donate Surplus
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} FoodBridge. Built to eliminate edible food waste.</p>
            <p className="inline-flex items-center gap-2 text-slate-400">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  serverOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {serverOnline
                ? 'API & SQLite database connected'
                : 'API status checking'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
