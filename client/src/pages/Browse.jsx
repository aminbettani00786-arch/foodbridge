import { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  MapPin,
  Search,
  Sprout,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import {
  AppShell,
  Button,
  Card,
  FoodImage,
  Input,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  FOOD_CATEGORIES,
  formatShortCountdown,
} from '../utils/listings.js';

function ListingSkeletonGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading surplus food listings"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-[20px] border border-[#E5DEC9] bg-[#FFFDF8] shadow-editorial"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-[#EFE8D8]" />
          <div className="space-y-3.5 p-5">
            <div className="h-3 w-24 animate-pulse rounded-full bg-[#EFE8D8]" />
            <div className="h-6 w-3/4 animate-pulse rounded-lg bg-[#E8DFCC]" />
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="h-10 animate-pulse rounded-xl bg-[#F3EBDA]" />
              <div className="h-10 animate-pulse rounded-xl bg-[#F3EBDA]" />
            </div>
            <div className="h-11 w-full animate-pulse rounded-2xl bg-[#E8DFCC]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Browse() {
  const { token } = useAuth();
  const toast = useToast();

  const [listings, setListings] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [claimingId, setClaimingId] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: 'available' });
      if (search.trim()) params.set('search', search.trim());
      if (category) params.set('category', category);
      if (area) params.set('area', area);

      const response = await fetch(`/api/listings?${params.toString()}`);
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load available listings.');
      }
      setListings(data);

      if (!search.trim() && !category && !area) {
        const distinctAreas = Array.from(
          new Set(data.map((item) => item.area).filter(Boolean))
        ).sort((a, b) => a.localeCompare(b));
        setAreas(distinctAreas);
      }
    } catch (error) {
      toast.error(error.message || 'Could not load food listings.');
    } finally {
      setLoading(false);
    }
  }, [search, category, area, toast]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleClaim = async (item) => {
    setClaimingId(item.id);
    try {
      const response = await fetch(`/api/listings/${item.id}/claim`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Could not claim listing.');
      }

      setListings((prev) => prev.filter((entry) => entry.id !== item.id));
      toast.success(
        `Claimed "${item.title}" from ${item.donor_name}.`,
        'Pickup Reserved'
      );
    } catch (error) {
      toast.error(error.message || 'Failed to claim listing.');
    } finally {
      setClaimingId(null);
    }
  };

  const hasFilters = Boolean(search.trim() || category || area);

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setArea('');
  };

  return (
    <AppShell>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
            Receiver Marketplace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
            Browse Surplus Food
          </h1>
          <p className="mt-1 text-sm text-[#57564E]">
            Urgent donations expiring soonest appear first so nothing spoils.
          </p>
        </div>
        <Button variant="outline" size="sm" to="/my-claims">
          View My Claims
        </Button>
      </div>

      {/* Search & Area Bar + Category Filter Chips */}
      <div className="mb-8 space-y-4">
        <Card padding="sm" className="p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#57564E]"
              />
              <label htmlFor="browse-search" className="visually-hidden">
                Search surplus food
              </label>
              <input
                id="browse-search"
                type="search"
                placeholder="Search meals, bakeries, or neighborhoods..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-[#D8D0BE] bg-[#FAF5EA]/70 pr-4 pl-11 text-base text-[#1B1B18] placeholder:text-[#6E6C62] transition-colors focus-visible:border-[#1F3D2B] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#1F3D2B]"
              />
            </div>

            <div className="md:w-56">
              <Input
                as="select"
                aria-label="Filter by pickup area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              >
                <option value="">All Neighborhoods</option>
                {areas.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </Input>
            </div>

            {hasFilters ? (
              <Button
                variant="ghost"
                size="md"
                onClick={clearFilters}
                className="shrink-0"
              >
                Reset
              </Button>
            ) : null}
          </div>
        </Card>

        {/* Category Filter Chips */}
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={category === ''}
            onClick={() => setCategory('')}
            className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] ${
              category === ''
                ? 'border-[#1F3D2B] bg-[#1F3D2B] text-[#FAF5EA] shadow-editorial'
                : 'border-[#DFD4BC] bg-[#FFFDF8] text-[#57564E] hover:border-[#1F3D2B]/40 hover:text-[#1B1B18]'
            }`}
          >
            All Categories
          </button>
          {FOOD_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(active ? '' : cat)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] ${
                  active
                    ? 'border-[#1F3D2B] bg-[#1F3D2B] text-[#FAF5EA] shadow-editorial'
                    : 'border-[#DFD4BC] bg-[#FFFDF8] text-[#57564E] hover:border-[#1F3D2B]/40 hover:text-[#1B1B18]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <ListingSkeletonGrid />
      ) : listings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <div className="relative mb-5 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F3EBDA] text-[#1F3D2B] ring-8 ring-[#FAF5EA]">
            <UtensilsCrossed aria-hidden="true" className="h-8 w-8" />
            <span className="absolute -right-2 -bottom-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#4C9A57] text-white shadow-editorial">
              <Sprout aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1B1B18]">
            Nothing available matches those filters
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#57564E]">
            {hasFilters
              ? 'Try clearing your search or category chips to see all fresh surplus ready for pickup right now.'
              : 'Local kitchens post new surplus throughout the day. Check back shortly for fresh batches.'}
          </p>
          {hasFilters ? (
            <Button variant="primary" className="mt-6" onClick={clearFilters}>
              Show All Surplus
            </Button>
          ) : null}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => {
            const shortCountdown = formatShortCountdown(item.expiry_time, nowMs);
            const isUrgent = item.urgency === 'urgent';

            return (
              <Card
                key={item.id}
                padding="none"
                hoverable
                className={`flex flex-col overflow-hidden ${
                  isUrgent ? 'border-[#E4572E]/45' : ''
                }`}
              >
                {/* Image-first card header */}
                <div className="relative">
                  <FoodImage
                    category={item.category}
                    alt={item.title}
                    className="aspect-[16/10] w-full"
                  />
                  <div className="absolute top-3.5 left-3.5">
                    <span className="inline-block rounded-full border border-[#E5DEC9]/90 bg-[#FAF5EA]/95 px-3 py-1 text-[11px] font-bold tracking-wide text-[#1F3D2B] shadow-xs backdrop-blur-xs">
                      {item.category}
                    </span>
                  </div>
                  <div className="absolute top-3.5 right-3.5">
                    {isUrgent ? (
                      <StatusBadge
                        status="urgent"
                        pulse
                        label={`Urgent · ${shortCountdown}`}
                        className="bg-[#E4572E] text-white border-[#E4572E] shadow-sm [&>span]:bg-white"
                      />
                    ) : (
                      <StatusBadge status={item.urgency} className="bg-[#FFFDF8]/92 backdrop-blur-xs" />
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-5 p-5">
                  <div>
                    <h2 className="font-display text-xl font-bold leading-snug text-[#1B1B18]">
                      {item.title}
                    </h2>

                    <div className="mt-3 space-y-1.5 text-sm text-[#57564E]">
                      <p className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1B1B18]">
                          {item.quantity}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            isUrgent
                              ? 'text-[#E4572E]'
                              : item.urgency === 'soon'
                                ? 'text-[#8A5408]'
                                : 'text-[#4C9A57]'
                          }`}
                        >
                          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                          {shortCountdown}
                        </span>
                      </p>

                      <p className="inline-flex items-center gap-1.5 text-xs">
                        <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                        <span className="font-medium text-[#1B1B18]">{item.area}</span>
                      </p>

                      <p className="flex items-center gap-1.5 text-xs">
                        <User aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                        <span>{item.donor_name}</span>
                      </p>
                    </div>
                  </div>

                  <Button
                    variant={isUrgent ? 'accent' : 'primary'}
                    size="md"
                    loading={claimingId === item.id}
                    disabled={item.urgency === 'expired'}
                    onClick={() => handleClaim(item)}
                    className="w-full"
                  >
                    {item.urgency === 'expired' ? 'Expired' : 'Claim Pickup'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
