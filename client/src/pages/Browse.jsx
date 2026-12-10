import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Input,
  Navbar,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  FOOD_CATEGORIES,
  formatCountdown,
  formatReadableDateTime,
} from '../utils/listings.js';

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

      // Keep the area dropdown populated with all known areas.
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Browse Food
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Urgent donations expiring soonest appear first so nothing goes to waste.
            </p>
          </div>
          <Button variant="outline" to="/my-claims">
            View My Claims
          </Button>
        </div>

        <Card className="mb-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <Input
                label="Search surplus food"
                type="search"
                placeholder="Search title, donor, or neighborhood..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="md:col-span-3">
              <Input
                as="select"
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Input>
            </div>
            <div className="md:col-span-3">
              <Input
                as="select"
                label="Area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              >
                <option value="">All Areas</option>
                {areas.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </Input>
            </div>
            <div className="md:col-span-1">
              {hasFilters ? (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={clearFilters}
                  className="w-full md:min-h-12"
                >
                  Clear
                </Button>
              ) : null}
            </div>
          </div>
        </Card>

        {loading ? (
          <Card className="flex flex-col items-center justify-center gap-3 py-20">
            <Spinner size="lg" label="Loading available food" />
            <p className="text-sm text-slate-500">Finding available surplus near you...</p>
          </Card>
        ) : listings.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No available food matches right now
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              {hasFilters
                ? 'Try clearing your search or category/area filters to see more listings.'
                : 'Check back soon—local restaurants and markets post new surplus throughout the day.'}
            </p>
            {hasFilters ? (
              <Button variant="outline" className="mt-5" onClick={clearFilters}>
                Clear Filters
              </Button>
            ) : null}
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => {
              const countdown = formatCountdown(item.expiry_time, nowMs);
              const isUrgent = item.urgency === 'urgent';

              return (
                <Card
                  key={item.id}
                  hoverable
                  className={`flex flex-col justify-between gap-5 ${
                    isUrgent ? 'border-red-200 bg-red-50/20' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2.5">
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                        {item.category}
                      </span>
                      <StatusBadge status={item.urgency} />
                    </div>

                    <h2 className="mt-3 text-lg font-semibold text-slate-950">
                      {item.title}
                    </h2>

                    <p
                      className={`mt-1.5 text-xs font-semibold ${
                        isUrgent
                          ? 'text-red-700'
                          : item.urgency === 'soon'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {countdown} · Until {formatReadableDateTime(item.expiry_time)}
                    </p>

                    <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs">
                      <div>
                        <dt className="font-medium text-slate-500">Quantity</dt>
                        <dd className="mt-0.5 font-semibold text-slate-900">
                          {item.quantity}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-500">Pickup Area</dt>
                        <dd className="mt-0.5 font-semibold text-slate-900">
                          {item.area}
                        </dd>
                      </div>
                      <div className="col-span-2 border-t border-slate-200/70 pt-2">
                        <dt className="font-medium text-slate-500">Donor</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {item.donor_name}
                          {item.donor_phone ? ` · ${item.donor_phone}` : ''}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <Button
                    variant="primary"
                    size="md"
                    loading={claimingId === item.id}
                    disabled={item.urgency === 'expired'}
                    onClick={() => handleClaim(item)}
                    className="w-full"
                  >
                    {item.urgency === 'expired' ? 'Expired' : 'Claim'}
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
