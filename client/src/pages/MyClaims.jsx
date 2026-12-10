import { useCallback, useEffect, useState } from 'react';
import {
  ClipboardList,
  Clock,
  MapPin,
  Phone,
  Sprout,
  User,
} from 'lucide-react';
import {
  AppShell,
  Button,
  Card,
  FoodImage,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatReadableDateTime, formatShortCountdown } from '../utils/listings.js';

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
    <AppShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
            Receiver Queue
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
            My Claims
          </h1>
          <p className="mt-1 text-sm text-[#57564E]">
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
          <p className="text-sm text-[#57564E]">Loading your claimed pickups...</p>
        </Card>
      ) : claims.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <div className="relative mb-5 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F3EBDA] text-[#1F3D2B] ring-8 ring-[#FAF5EA]">
            <ClipboardList aria-hidden="true" className="h-8 w-8" />
            <span className="absolute -right-2 -bottom-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#4C9A57] text-white shadow-editorial">
              <Sprout aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1B1B18]">
            No claimed pickups yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#57564E]">
            Browse available surplus food from local donors and claim batches
            for your community.
          </p>
          <Button variant="primary" to="/browse" className="mt-6">
            Browse Available Food
          </Button>
        </Card>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge
              status="claimed"
              label={`${claims.filter((c) => c.status === 'claimed').length} Active Claims`}
            />
            <StatusBadge
              status="collected"
              label={`${claims.filter((c) => c.status === 'collected').length} Collected`}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {claims.map((item) => {
            const countdown = formatShortCountdown(item.expiry_time, nowMs);
            return (
              <Card key={item.id} hoverable className="flex flex-col justify-between gap-4 p-5">
                <div className="flex items-start gap-4">
                  <FoodImage
                    category={item.category}
                    alt={item.title}
                    className="h-24 w-24 shrink-0 rounded-[16px]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#4C9A57]">
                        {item.category}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.status === 'claimed' ? (
                          <StatusBadge status={item.urgency} />
                        ) : null}
                        <StatusBadge status={item.status} />
                      </div>
                    </div>

                    <h2 className="mt-1 font-display text-lg font-semibold text-[#1B1B18]">
                      {item.title}
                    </h2>

                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#57564E]">
                      <span className="font-semibold text-[#1B1B18]">{item.quantity}</span>
                      <span>·</span>
                      <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                      <span>{item.area}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DEC9] pt-3.5 text-xs">
                  <div className="inline-flex items-center gap-2 text-[#57564E]">
                    <User aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                    <span className="font-semibold text-[#1B1B18]">{item.donor_name}</span>
                    {item.donor_phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone aria-hidden="true" className="h-3 w-3" />
                        {item.donor_phone}
                      </span>
                    ) : null}
                  </div>

                  {item.status === 'claimed' ? (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        item.urgency === 'urgent'
                          ? 'text-[#E4572E]'
                          : 'text-[#57564E]'
                      }`}
                    >
                      <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                      {countdown} ({formatReadableDateTime(item.expiry_time)})
                    </span>
                  ) : (
                    <span className="font-semibold text-[#1F3D2B]">
                      Pickup completed
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
          </div>
        </div>
      )}
    </AppShell>
  );
}
