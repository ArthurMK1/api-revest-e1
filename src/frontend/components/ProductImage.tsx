import { useState } from "react";

const FALLBACK_KEY = "revest.fallbackImages";

interface FallbackEntry {
  url: string;
  ts: number;
}

const PEXELS_FALLBACK = [
  "https://images.pexels.com/photos/7945552/pexels-photo-7945552.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/20620137/pexels-photo-20620137.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/15569150/pexels-photo-15569150.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/8499032/pexels-photo-8499032.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/7737914/pexels-photo-7737914.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/27869836/pexels-photo-27869836.jpeg?auto=compress&cs=tinysrgb&w=600",
];

function loadCache(): Record<string, FallbackEntry> {
  try {
    return JSON.parse(localStorage.getItem(FALLBACK_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveCache(cache: Record<string, FallbackEntry>) {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(cache));
  } catch {
    // storage cheio ou indisponível: segue sem cache
  }
}

function pickFallback(key: string): string {
  const cache = loadCache();
  const cached = cache[key];
  if (cached && Date.now() - cached.ts < 1000 * 60 * 60 * 24 * 30) {
    return cached.url;
  }
  const url = PEXELS_FALLBACK[Math.abs(hashCode(key)) % PEXELS_FALLBACK.length];
  cache[key] = { url, ts: Date.now() };
  saveCache(cache);
  return url;
}

function hashCode(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h << 5) - h + value.charCodeAt(i);
    h |= 0;
  }
  return h;
}

export default function ProductImage({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [current, setCurrent] = useState<string | null>(src || null);
  const [failedOnce, setFailedOnce] = useState(false);

  if (!current) {
    return (
      <div className={`skeleton h-full w-full ${className}`} aria-label={alt} />
    );
  }

  return (
    <img
      src={current}
      alt={alt}
      loading="lazy"
      className={`h-full w-full object-cover object-center ${className}`}
      onError={() => {
        if (!failedOnce) {
          setFailedOnce(true);
          setCurrent(pickFallback(alt || current));
        } else {
          setCurrent(null);
        }
      }}
    />
  );
}
