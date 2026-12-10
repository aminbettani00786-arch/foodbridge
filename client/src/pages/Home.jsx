import { useCallback, useEffect, useState } from 'react';

export default function Home() {
  const [health, setHealth] = useState({
    state: 'loading',
    reachable: false,
    database: null,
    timestamp: null,
    error: null,
  });

  const checkServer = useCallback(async (signal) => {
    setHealth((prev) => ({ ...prev, state: 'loading', error: null }));

    try {
      const response = await fetch('/api/health', { signal });
      const data = await response.json().catch(() => null);

      if (!response.ok || data?.status !== 'ok') {
        setHealth({
          state: 'unreachable',
          reachable: false,
          database: data?.database ?? 'disconnected',
          timestamp: data?.timestamp ?? null,
          error: data?.error ?? `HTTP ${response.status}`,
        });
        return;
      }

      setHealth({
        state: 'reachable',
        reachable: true,
        database: data.database,
        timestamp: data.timestamp,
        error: null,
      });
    } catch (error) {
      if (error.name === 'AbortError') return;

      setHealth({
        state: 'unreachable',
        reachable: false,
        database: null,
        timestamp: null,
        error: error.message || 'Unable to reach server',
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkServer(controller.signal);
    return () => controller.abort();
  }, [checkServer]);

  const statusText =
    health.state === 'loading'
      ? 'Checking server connection...'
      : health.reachable
        ? 'Server is reachable'
        : 'Server is not reachable';

  const badgeText =
    health.state === 'loading'
      ? 'Checking'
      : health.reachable
        ? 'Connected'
        : 'Unreachable';

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Surplus Food
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Full-stack workspace status and API health overview.
        </p>
      </header>

      <article className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-950 shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-emerald-950">
            Backend Server Status
          </h2>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400 bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-900">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-emerald-700"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              {health.reachable ? (
                <path
                  fillRule="evenodd"
                  d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.2 7.25a1 1 0 0 1-1.42-.004L3.29 9.15a1 1 0 1 1 1.42-1.41l4.09 4.115 6.49-6.535a1 1 0 0 1 1.414-.03Z"
                  clipRule="evenodd"
                />
              ) : (
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-.75-11.5a.75.75 0 0 1 1.5 0v4.25a.75.75 0 0 1-1.5 0V6.5Zm.75 7.75a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                  clipRule="evenodd"
                />
              )}
            </svg>
            {badgeText}
          </span>
        </header>

        <div className="mt-4 space-y-3">
          <p
            role="status"
            aria-live="polite"
            className="text-base font-medium text-emerald-900"
          >
            {statusText}
          </p>

          <dl className="grid grid-cols-1 gap-2 rounded-xl border border-emerald-200 bg-white/80 p-4 text-sm text-emerald-950 sm:grid-cols-2">
            <div>
              <dt className="font-medium text-emerald-800">Endpoint</dt>
              <dd className="mt-0.5 font-mono text-emerald-950">/api/health</dd>
            </div>
            <div>
              <dt className="font-medium text-emerald-800">Database</dt>
              <dd className="mt-0.5 capitalize text-emerald-950">
                {health.database ?? 'Unknown'}
              </dd>
            </div>
            {health.timestamp ? (
              <div className="sm:col-span-2">
                <dt className="font-medium text-emerald-800">Last Checked</dt>
                <dd className="mt-0.5 font-mono text-xs text-emerald-900">
                  {health.timestamp}
                </dd>
              </div>
            ) : null}
            {health.error ? (
              <div className="sm:col-span-2">
                <dt className="font-medium text-emerald-800">Details</dt>
                <dd className="mt-0.5 text-emerald-950">{health.error}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <footer className="mt-5">
          <button
            type="button"
            onClick={() => checkServer()}
            disabled={health.state === 'loading'}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {health.state === 'loading' ? 'Checking...' : 'Check Server Again'}
          </button>
        </footer>
      </article>
    </main>
  );
}
