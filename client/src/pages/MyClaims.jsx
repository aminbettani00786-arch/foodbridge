import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Navbar,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCountdown, formatReadableDateTime } from '../utils/listings.js';

export default function MyClaims() {
  const { token } = useAuth();
  const toast = useToast();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const loadClaims = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/my/claims', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load your claims.');
      }
      setClaims(data);
    } catch (error) {
      toast.error(error.message || 'Could not load your claims.');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              My Claims
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Surplus batches your organization has claimed or collected.
            </p>
          </div>
          <Button variant="primary" to="/browse">
            Browse Food
          </Button>
        </div>

        {loading ? (
          <Card className="flex flex-col items-center justify-center gap-3 py-20">
            <Spinner size="lg" label="Loading your claims" />
            <p className="text-sm text-slate-500">Loading your claimed pickups...</p>
          </Card>
        ) : claims.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No claimed pickups yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              Browse available surplus food from local donors and claim batches
              for your community.
            </p>
            <Button variant="primary" to="/browse" className="mt-6">
              Browse Available Food
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {claims.map((item) => {
              const countdown = formatCountdown(item.expiry_time, nowMs);
              return (
                <Card key={item.id} className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-emerald-800">
                          {item.category}
                        </span>
                        <h2 className="mt-0.5 text-lg font-semibold text-slate-950">
                          {item.title}
                        </h2>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.status === 'claimed' ? (
                          <StatusBadge status={item.urgency} />
                        ) : null}
                        <StatusBadge status={item.status} />
                      </div>
                    </div>

                    <p className="mt-2 text-sm text-slate-700">
                      <span className="font-semibold">{item.quantity}</span> · Pickup
                      in <span className="font-semibold">{item.area}</span>
                    </p>

                    {item.status === 'claimed' ? (
                      <p
                        className={`mt-1.5 text-xs font-semibold ${
                          item.urgency === 'urgent'
                            ? 'text-red-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {countdown} · By {formatReadableDateTime(item.expiry_time)}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs font-medium text-teal-800">
                        Pickup completed and confirmed by donor
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
                    Donor: <span className="font-semibold text-slate-900">{item.donor_name}</span>
                    {item.donor_phone ? ` · ${item.donor_phone}` : ''}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
