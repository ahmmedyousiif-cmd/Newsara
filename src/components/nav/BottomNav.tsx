"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, Settings } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/unit") || pathname === "/lessons";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      dir="ltr"
      aria-label="Primary Navigation"
      className="pointer-events-auto absolute inset-x-0 bottom-0 z-40 select-none"
    >
      {/* Wavy Dark Purple Bar with Metallic Gold Top Edge */}
      <div className="relative w-full">
        <svg
          aria-hidden
          viewBox="0 0 460 92"
          preserveAspectRatio="none"
          className="block h-[82px] w-full drop-shadow-[0_-6px_18px_rgba(43,10,89,0.22)]"
        >
          <defs>
            <linearGradient id="navPurpleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5D24AD" />
              <stop offset="52%" stopColor="#411380" />
              <stop offset="100%" stopColor="#2B095B" />
            </linearGradient>
            <linearGradient id="navGoldRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C98D20" />
              <stop offset="22%" stopColor="#FBE59E" />
              <stop offset="50%" stopColor="#D89E2D" />
              <stop offset="78%" stopColor="#FCE9AE" />
              <stop offset="100%" stopColor="#C4861C" />
            </linearGradient>
          </defs>

          <path
            d="M0 16 C 72 0, 148 24, 230 20 C 312 16, 388 0, 460 16 L 460 92 L 0 92 Z"
            fill="url(#navPurpleGrad)"
          />
          <path
            d="M0 16 C 72 0, 148 24, 230 20 C 312 16, 388 0, 460 16"
            fill="none"
            stroke="url(#navGoldRim)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        <ul className="absolute inset-x-0 bottom-0 top-3 flex items-center justify-around px-4 pb-[max(0.45rem,env(safe-area-inset-bottom))]">
          {tabs.map((tab) => {
            const active = isActive(pathname, tab.href);
            const Icon = tab.icon;

            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  prefetch
                  className="relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 transition-transform duration-150 active:scale-95"
                >
                  <Icon
                    className={`h-6 w-6 transition-colors ${
                      active
                        ? "fill-[#F7D36A]/25 text-[#F7D36A] drop-shadow-[0_0_8px_rgba(247,211,106,0.45)]"
                        : "text-[#E4D7FA]"
                    }`}
                    strokeWidth={active ? 2.2 : 1.9}
                  />
                  <span
                    className={`font-[family-name:var(--font-sara-sans),sans-serif] text-[12px] leading-tight tracking-tight ${
                      active
                        ? "font-bold text-[#F7D36A]"
                        : "font-medium text-[#E4D7FA]"
                    }`}
                  >
                    {tab.label}
                  </span>
                  {active ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -bottom-1 h-1.5 w-14 rounded-full bg-[#F7D36A]/55 blur-[4px]"
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
