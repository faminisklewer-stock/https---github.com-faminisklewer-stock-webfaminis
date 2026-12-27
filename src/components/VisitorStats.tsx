"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Stats = { online: number | null; today: number | null; total: number | null };

const emptyStats: Stats = { online: null, today: null, total: null };
const VisitorStatsContext = createContext<Stats>(emptyStats);
const storageKey = "faminis-visitor-id";

// crypto.randomUUID() is missing on plain http, for example when testing from a phone on the LAN.
function createVisitorId() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (digit) =>
    (Number(digit) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(digit) / 4)))).toString(16),
  );
}

function getVisitorId() {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) return stored;
    const visitorId = createVisitorId();
    window.localStorage.setItem(storageKey, visitorId);
    return visitorId;
  } catch {
    return createVisitorId();
  }
}

export function VisitorStatsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<Stats>(emptyStats);

  useEffect(() => {
    let cancelled = false;
    let disconnect: (() => void) | undefined;

    async function connect() {
      const { getBrowserSupabaseClient } = await import("@/lib/supabase/browser");
      if (cancelled) return;
      const supabase = getBrowserSupabaseClient();
      const visitorId = getVisitorId();

      // Keyed by visitor id so several tabs from one browser count as one person.
      const channel = supabase.channel("site-visitors", { config: { presence: { key: visitorId } } });
      disconnect = () => { void supabase.removeChannel(channel); };
      channel
        .on("presence", { event: "sync" }, () => {
          const online = Object.keys(channel.presenceState()).length;
          setStats((current) => ({ ...current, online: online || null }));
        })
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void channel.track({});
          else setStats((current) => ({ ...current, online: null }));
        });

      const { data, error } = await supabase.rpc("record_site_visit", { p_visitor_id: visitorId });
      if (error) {
        console.warn("Site visit could not be recorded.", error.message);
        return;
      }
      if (!cancelled) setStats((current) => ({ ...current, today: data.today, total: data.total }));
    }

    connect().catch((error) => console.warn("Visitor counter is unavailable.", error));

    return () => {
      cancelled = true;
      disconnect?.();
    };
  }, []);

  return <VisitorStatsContext.Provider value={stats}>{children}</VisitorStatsContext.Provider>;
}

export function VisitorStats() {
  const { online, today, total } = useContext(VisitorStatsContext);
  const items = [
    { label: "sedang online", value: online },
    { label: "pengunjung hari ini", value: today },
    { label: "total kunjungan", value: total },
  ].filter((item): item is { label: string; value: number } => item.value !== null);

  if (!items.length) return null;

  return (
    <section className="visitor-stats wrap" aria-label="Pengunjung website">
      <ul>
        {items.map((item) => (
          <li key={item.label}>
            <strong>{item.value.toLocaleString("id-ID")}</strong> <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
