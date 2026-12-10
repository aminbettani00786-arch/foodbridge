import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  HandHeart,
  Leaf,
  MapPin,
  PackageCheck,
  PlusCircle,
  Quote,
  Search,
  ShieldCheck,
  Sprout,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import {
  Button,
  Card,
  CountUpNumber,
  FoodBridgeLogo,
  FoodImage,
  Navbar,
  Reveal,
  Spinner,
  StatusBadge,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { HERO_PHOTOS } from '../utils/foodImages.js';
import { FOOD_CATEGORIES, formatCountdown } from '../utils/listings.js';

const HOW_IT_WORKS = [
  {
    number: '01',
    role: 'Donors',
    title: 'Post surplus in thirty seconds',
    description:
      'Bistros, bakeries, and markets share what is left at the end of a shift—portions, pickup window, and neighborhood.',
    Icon: PlusCircle,
  },
  {
    number: '02',
    role: 'Receivers',
    title: 'Claim urgent batches first',
    description:
      'Nearby shelters and pantries see time-sensitive items ranked at the top and lock a pickup with one tap—no phone tag.',
    Icon: HandHeart,
  },
  {
    number: '03',
    role: 'Verified Handoff',
    title: 'Collect warm food, log meals saved',
    description:
      'Pickup drivers arrive before expiry, donors confirm collection, and every rescued meal updates community impact totals.',
    Icon: PackageCheck,
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Before FoodBridge, trays of roasted vegetables and sourdough went into compost every Sunday night. Now Eastside Kitchen claims them in ten minutes flat.',
    author: 'Elena Vance',
    role: 'Head Baker, Golden Crust Bakery',
    area: 'Midtown',
    initials: 'EV',
  },
  {
    quote:
      'Seeing exact expiry countdowns changes everything for our volunteer drivers. We prioritize urgent pickups first and serve hot meals the same evening.',
    author: 'Marcus Thorne',
    role: 'Director, Eastside Community Kitchen',
    area: 'Eastside',
    initials: 'MT',
  },
];

const FALLBACK_FEED = [
  {
    id: 1,
    title: 'Roasted Vegetable Pasta Trays',
    category: 'Cooked Meals',
    donor_name: 'Green Hearth Bistro',
    area: 'Downtown',
    quantity: '18 portions',
    urgency: 'urgent',
    expiry_time: new Date(Date.now() + 75 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    title: 'Warm Rosemary Focaccia Loaves',
    category: 'Bakery',
    donor_name: 'Golden Crust Bakery',
    area: 'Midtown',
    quantity: '12 loaves',
    urgency: 'soon',
    expiry_time: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    title: 'Heirloom Tomatoes & Bell Peppers',
    category: 'Fruits and Vegetables',
    donor_name: 'Harbor Fresh Market',
    area: 'Harbor District',
    quantity: '12 kg',
    urgency: 'fresh',
    expiry_time: new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString(),
  },
];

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
        if (statsRes.ok) setStats(await statsRes.json());
        if (listingsRes.ok) setListings(await listingsRes.json());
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
  const featuredUrgent = previewListings[0];

  return (
    <div className="min-h-screen bg-[#FAF5EA] text-[#1B1B18]">
      <Navbar />

      <main>
        {/* Asymmetric Hero */}
        <section className="relative overflow-hidden bg-grain pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20">
          {/* Organic warm ambient shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 -z-10 h-96 w-96 rounded-full bg-[#4C9A57]/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 -left-20 -z-10 h-80 w-80 rounded-full bg-[#F2A33A]/14 blur-3xl"
          />

          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DFD4BC] bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#1F3D2B] shadow-xs">
                <Sprout aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                <span>
                  {serverOnline
                    ? 'Live Community Rescue Network'
                    : 'Neighborhood Surplus Redistribution'}
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-[#1B1B18] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
                Good food belongs on tables,{' '}
                <span className="italic text-[#4C9A57]">not</span> in landfills.
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#57564E] sm:text-xl">
                FoodBridge pairs local kitchens, bakeries, and grocers with nearby
                shelters in real time—routing fresh surplus before the clock runs
                out.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Button variant="primary" size="lg" to={donateTarget}>
                  Donate Food
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg" to={findTarget}>
                  <Search aria-hidden="true" className="h-4 w-4 text-[#4C9A57]" />
                  Find Food
                </Button>
              </div>

              <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E5DEC9] pt-6 text-sm text-[#57564E]">
                <li className="inline-flex items-center gap-2">
                  <Clock aria-hidden="true" className="h-4 w-4 text-[#4C9A57]" />
                  Urgency-sorted pickups
                </li>
                <li className="inline-flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#4C9A57]" />
                  Verified local partners
                </li>
                <li className="inline-flex items-center gap-2">
                  <Leaf aria-hidden="true" className="h-4 w-4 text-[#4C9A57]" />
                  Zero platform fees
                </li>
              </ul>
            </div>

            {/* Right Overlapping Food Photography Collage */}
            <div className="relative mx-auto w-full max-w-lg lg:col-span-6 lg:max-w-none">
              <div className="relative px-2 pt-4 pb-6 sm:px-8 sm:pt-6 sm:pb-12">
                {/* Main Hero Photo */}
                <div className="relative z-10 overflow-hidden rounded-[24px] border-4 border-[#FAF5EA] shadow-editorial-lg">
                  <FoodImage
                    src={HERO_PHOTOS.primary.src}
                    alt={HERO_PHOTOS.primary.alt}
                    fallbackColor={HERO_PHOTOS.primary.fallbackColor}
                    fetchPriority="high"
                    className="aspect-[4/3] w-full"
                  />
                </div>

                {/* Overlapping Top-Right Produce Photo */}
                <div className="absolute -top-2 right-0 z-20 hidden w-44 rotate-2 overflow-hidden rounded-[20px] border-4 border-[#FAF5EA] shadow-editorial-lg sm:block lg:w-48">
                  <FoodImage
                    src={HERO_PHOTOS.produce.src}
                    alt={HERO_PHOTOS.produce.alt}
                    fallbackColor={HERO_PHOTOS.produce.fallbackColor}
                    fetchPriority="high"
                    className="aspect-[4/3] w-full"
                  />
                </div>

                {/* Overlapping Bottom-Left Bakery Photo */}
                <div className="relative z-20 -mt-12 w-44 -rotate-2 overflow-hidden rounded-[20px] border-4 border-[#FAF5EA] shadow-editorial-lg sm:absolute sm:bottom-0 sm:left-0 sm:mt-0 sm:w-52">
                  <FoodImage
                    src={HERO_PHOTOS.bakery.src}
                    alt={HERO_PHOTOS.bakery.alt}
                    fallbackColor={HERO_PHOTOS.bakery.fallbackColor}
                    className="aspect-[4/3] w-full"
                  />
                </div>

                {/* Floating Live Rescue Pill */}
                {featuredUrgent ? (
                  <div className="relative z-30 mt-5 ml-auto w-full max-w-xs rounded-[20px] border border-[#E5DEC9] bg-[#FFFDF8]/95 p-4 shadow-editorial-lg backdrop-blur-md sm:absolute sm:right-2 sm:bottom-2 sm:mt-0">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={featuredUrgent.urgency || 'urgent'} />
                      <span className="text-xs font-medium text-[#57564E]">
                        {featuredUrgent.area}
                      </span>
                    </div>
                    <p className="mt-2 truncate font-display text-sm font-semibold text-[#1B1B18]">
                      {featuredUrgent.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#57564E]">
                      {featuredUrgent.quantity} ·{' '}
                      {formatCountdown(featuredUrgent.expiry_time)}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* Live Stats Strip with Count-Up Numbers */}
        <section
          aria-label="Live impact numbers"
          className="border-y border-[#E5DEC9] bg-[#F3EBDA]/85 py-12"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
            <Reveal className="flex items-center gap-4">
              <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#1F3D2B] text-[#FAF5EA] shadow-editorial">
                <UtensilsCrossed aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-bold tracking-tight text-[#1F3D2B] sm:text-4xl">
                  <CountUpNumber target={stats.totalMealsSaved || 46} suffix="+" />
                </p>
                <p className="text-sm font-medium text-[#57564E]">
                  Meals rescued from waste
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={90} className="flex items-center gap-4">
              <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#4C9A57] text-white shadow-editorial">
                <Store aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-bold tracking-tight text-[#1F3D2B] sm:text-4xl">
                  <CountUpNumber target={28} suffix="+" />
                </p>
                <p className="text-sm font-medium text-[#57564E]">
                  Kitchens, bakeries &amp; pantries
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={180} className="flex items-center gap-4">
              <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#F2A33A] text-[#1B1B18] shadow-editorial">
                <MapPin aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-bold tracking-tight text-[#1F3D2B] sm:text-4xl">
                  <CountUpNumber target={6} />
                </p>
                <p className="text-sm font-medium text-[#57564E]">
                  Connected city neighborhoods
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* How It Works (01 02 03) */}
        <section id="how-it-works" className="py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
                How It Works
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl lg:text-5xl">
                Three calm steps from closing-time surplus to warm supper.
              </h2>
            </Reveal>

            <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
              {HOW_IT_WORKS.map((step, index) => {
                const Icon = step.Icon;
                return (
                  <Reveal key={step.number} delayMs={index * 100}>
                    <Card hoverable className="flex h-full flex-col justify-between p-7">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <span className="font-display text-5xl font-bold tracking-tight text-[#4C9A57]/35 sm:text-6xl">
                            {step.number}
                          </span>
                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF5EA] text-[#1F3D2B] ring-1 ring-[#E5DEC9]">
                            <Icon aria-hidden="true" className="h-5 w-5" />
                          </span>
                        </div>
                        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#9A5E08]">
                          {step.role}
                        </p>
                        <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1B1B18]">
                          {step.title}
                        </h3>
                        <p className="mt-3 text-base leading-relaxed text-[#57564E]">
                          {step.description}
                        </p>
                      </div>
                    </Card>
                  </Reveal>
                );
              })}
            </div>

            {/* Live Surplus Preview Strip */}
            <Reveal className="mt-16">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#1B1B18]">
                    Freshly listed right now
                  </h3>
                  <p className="mt-1 text-sm text-[#57564E]">
                    Sorted automatically with urgent items first.
                  </p>
                </div>
                <Button variant="outline" size="sm" to={findTarget}>
                  Explore all surplus
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>

              {loadingFeed ? (
                <Card className="flex items-center justify-center gap-3 py-14">
                  <Spinner size="md" label="Loading live listings" />
                  <span className="text-sm text-[#57564E]">
                    Fetching active neighborhood listings...
                  </span>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {previewListings.map((item) => {
                    const isUrgent = item.urgency === 'urgent';
                    return (
                      <Card
                        key={item.id}
                        padding="none"
                        hoverable
                        className="flex flex-col overflow-hidden"
                      >
                        <div className="relative p-3 pb-0">
                          <FoodImage
                            category={item.category}
                            alt={item.title}
                            className="aspect-[16/10] w-full rounded-[16px]"
                          />
                          <div className="absolute top-6 right-6">
                            <StatusBadge status={item.urgency || 'fresh'} />
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#4C9A57]">
                              {item.category}
                            </p>
                            <h4 className="mt-1 font-display text-lg font-semibold text-[#1B1B18]">
                              {item.title}
                            </h4>
                            <p className="mt-1.5 text-sm text-[#57564E]">
                              {item.donor_name ?? 'Local Partner'} · {item.area}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-[#E5DEC9] pt-3.5 text-xs">
                            <span className="font-semibold text-[#1B1B18]">
                              {item.quantity}
                            </span>
                            <span
                              className={
                                isUrgent
                                  ? 'font-semibold text-[#E4572E]'
                                  : 'font-medium text-[#57564E]'
                              }
                            >
                              {formatCountdown(item.expiry_time)}
                            </span>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </Reveal>
          </div>
        </section>

        {/* Problem Section with ONE Bold Statistic */}
        <section
          id="problem"
          className="relative overflow-hidden bg-[#1F3D2B] py-20 text-[#FAF5EA] sm:py-28"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#4C9A57]/20 blur-3xl"
          />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2A33A]">
                  Why It Matters
                </p>
                <p className="mt-4 font-display text-7xl font-bold tracking-tight text-[#F2A33A] sm:text-8xl lg:text-[7.5rem] lg:leading-none">
                  1/3
                </p>
              </div>

              <div className="lg:col-span-7">
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#FAF5EA] sm:text-4xl lg:text-5xl">
                  One-third of all food produced never reaches a plate.
                </h2>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#FAF5EA]/80">
                  Good food rarely goes to waste because nobody wants it—it spoils
                  because kitchens and shelters don&apos;t share a live window.
                  Giving teams clarity on what&apos;s fresh and expiring nearby turns
                  end-of-day surplus into reliable community meals.
                </p>
              </div>
            </Reveal>

            {/* 5 Category Photography Strip */}
            <Reveal className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {FOOD_CATEGORIES.map((category) => (
                <div
                  key={category}
                  className="group overflow-hidden rounded-[20px] border border-white/15 bg-[#162B1E]/80 p-2.5 transition-transform duration-300 hover:-translate-y-1"
                >
                  <FoodImage
                    category={category}
                    className="aspect-[4/3] w-full rounded-[14px]"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                  <p className="mt-2.5 px-1 pb-1 text-center font-display text-sm font-semibold text-[#FAF5EA]">
                    {category}
                  </p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Testimonial Section */}
        <section id="stories" className="py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
                From Local Partners
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
                Trusted by neighborhood kitchens and pantries.
              </h2>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-2">
              {TESTIMONIALS.map((item, idx) => (
                <Reveal key={item.author} delayMs={idx * 110}>
                  <Card variant="tinted" className="flex h-full flex-col justify-between p-8">
                    <div>
                      <Quote
                        aria-hidden="true"
                        className="h-8 w-8 text-[#F2A33A]"
                      />
                      <blockquote className="mt-4 font-display text-xl leading-relaxed text-[#1B1B18] sm:text-2xl">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div className="mt-8 flex items-center gap-3.5 border-t border-[#DFD4BC] pt-5">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1F3D2B] font-display text-sm font-bold text-[#FAF5EA]">
                        {item.initials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#1B1B18]">
                          {item.author}
                        </p>
                        <p className="text-xs text-[#57564E]">
                          {item.role} · {item.area}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Strong CTA Band */}
        <section className="pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="relative overflow-hidden rounded-[28px] bg-[#1F3D2B] px-6 py-14 text-[#FAF5EA] shadow-editorial-lg sm:px-12 sm:py-16">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -bottom-20 h-72 w-72 rounded-full bg-[#4C9A57]/25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 right-44 h-44 w-44 rounded-full bg-[#F2A33A]/20"
                />

                <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                  <div className="max-w-2xl">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2A33A]">
                      Join the Network
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                      Have surplus food tonight, or a kitchen ready to receive?
                    </h2>
                    <p className="mt-4 text-base text-[#FAF5EA]/80 sm:text-lg">
                      Create an account in under a minute and start routing fresh
                      food across your neighborhood.
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-3.5">
                    <Button variant="accent" size="lg" to={donateTarget}>
                      Donate Food
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      to={findTarget}
                      className="border-[#FAF5EA]/30 bg-[#FAF5EA] text-[#1F3D2B] hover:bg-white"
                    >
                      Find Food
                    </Button>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#2B4F39] bg-[#162B1E] text-[#FAF5EA]/80">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 text-[#FAF5EA]">
                <FoodBridgeLogo className="h-9 w-9" />
                <span className="font-display text-xl font-bold tracking-tight">
                  FoodBridge
                </span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FAF5EA]/80">
                A community-first surplus food platform connecting kitchens,
                bakeries, and grocers with local shelters before freshness fades.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[#F2A33A]">
                  Explore
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <a
                      href="#how-it-works"
                      className="rounded-md text-[#FAF5EA]/85 transition-colors hover:text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A33A]"
                    >
                      How It Works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#problem"
                      className="rounded-md text-[#FAF5EA]/85 transition-colors hover:text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A33A]"
                    >
                      Why It Matters
                    </a>
                  </li>
                  <li>
                    <a
                      href="#stories"
                      className="rounded-md text-[#FAF5EA]/85 transition-colors hover:text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A33A]"
                    >
                      Partner Stories
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[#F2A33A]">
                  Categories
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#FAF5EA]/80">
                  <li>Cooked Meals</li>
                  <li>Bakery</li>
                  <li>Fruits &amp; Vegetables</li>
                  <li>Packaged &amp; Dairy</li>
                </ul>
              </div>

              <div>
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[#F2A33A]">
                  Account
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/login"
                      className="rounded-md text-[#FAF5EA]/85 transition-colors hover:text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A33A]"
                    >
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="rounded-md text-[#FAF5EA]/85 transition-colors hover:text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A33A]"
                    >
                      Sign up
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={donateTarget}
                      className="rounded-md text-[#FAF5EA]/85 transition-colors hover:text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A33A]"
                    >
                      Donate Surplus
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-xs text-[#FAF5EA]/75 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} FoodBridge. Crafted for zero edible food waste.</p>
            <p className="inline-flex items-center gap-2 text-[#FAF5EA]/85">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  serverOnline ? 'bg-[#4C9A57]' : 'bg-[#F2A33A]'
                }`}
              />
              {serverOnline
                ? 'Live API & database connected'
                : 'Connecting to FoodBridge API'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
