"use client";

import Link from "next/link";
import { Show, UserButton, useUser } from "@clerk/nextjs";
import { useEffect, useRef } from "react";
import posthog from "posthog-js";
import { ArticleWithSourceAndAnalysis } from "@/lib/supabase/types";
import { formatTimeAgo } from "@/lib/utils";

const navItems = ["Home", "For You", "Local", "Blindspot"];

const topicChips = [
  "World Cup",
  "IPL",
  "Social Media",
  "Business & Markets",
  "Health & Medicine",
  "Soccer",
  "Artificial Intelligence",
  "Arsenal FC",
  "Extreme Weather and Disasters",
];


function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ChevronIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`h-4 w-4 stroke-current fill-none ${direction === "left" ? "rotate-180" : ""}`}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function BrandMark({ inverted = false }: { inverted?: boolean }) {
  const tone = inverted ? "text-white" : "text-[var(--foreground)]";
  const subTone = inverted ? "text-white/70" : "text-[var(--text-secondary)]";

  return (
    <div className="leading-none select-none">
      <div className={`text-[1.5rem] sm:text-[2rem] font-bold tracking-[-0.07em] ${tone}`}>
        biasly
      </div>
      <div className={`-mt-0.5 pl-0.5 text-[0.6rem] sm:text-[0.76rem] font-medium tracking-[-0.04em] ${subTone}`}>
        News
      </div>
    </div>
  );
}

function SocialIcon({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href="/"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/4 text-white/90 transition hover:bg-white/10"
    >
      {children}
    </Link>
  );
}

function BiasMeter({ left, center, right, showRuler = true }: { left: number; center: number; right: number; showRuler?: boolean }) {
  const total = left + center + right;
  const lPct = (left / total) * 100;
  const cPct = (center / total) * 100;
  const rPct = (right / total) * 100;

  // Make labels blank if segment is too narrow
  const leftLabel = lPct >= 14 ? `L ${left}%` : lPct >= 8 ? `${left}%` : "";
  const centerLabel = cPct >= 14 ? `Center ${center}%` : cPct >= 8 ? `${center}%` : "";
  const rightLabel = rPct >= 14 ? `Right ${right}%` : rPct >= 8 ? `${right}%` : "";

  return (
    <div className="w-full">
      {/* Contiguous Bar */}
      <div className="flex h-7 w-full overflow-hidden rounded-[4px] text-[11px] font-bold shadow-sm select-none border border-neutral-200/20">
        {lPct > 0 && (
          <div
            style={{ width: `${lPct}%` }}
            className="bg-[var(--bias-left)] text-white flex items-center justify-center transition-all duration-300 px-1"
          >
            {leftLabel}
          </div>
        )}
        {cPct > 0 && (
          <div
            style={{ width: `${cPct}%` }}
            className="bg-[var(--bias-center)] text-[var(--foreground)] flex items-center justify-center transition-all duration-300 px-1"
          >
            {centerLabel}
          </div>
        )}
        {rPct > 0 && (
          <div
            style={{ width: `${rPct}%` }}
            className="bg-[var(--bias-right)] text-white flex items-center justify-center transition-all duration-300 px-1"
          >
            {rightLabel}
          </div>
        )}
      </div>
      {/* Ruler markings */}
      {showRuler && (
        <div className="flex justify-between text-[10px] font-medium text-[var(--text-secondary)] px-0.5 mt-1 leading-none select-none">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
}

function ArticleCard({ article }: { article: ArticleWithSourceAndAnalysis }) {
  const category = article.category || "General";
  const region = article.region || "Global";
  const sourceName = article.sources?.name || "Unknown Source";
  
  const analysis = article.article_analyses;
  const left = analysis?.left_percentage ?? 33;
  const center = analysis?.center_percentage ?? 34;
  const right = analysis?.right_percentage ?? 33;
  const biasLabel = analysis?.bias_label || "unclear";
  const sentiment = analysis?.sentiment_label || "neutral";
  
  const timeAgo = formatTimeAgo(article.published_date);

  const handleArticleOpen = () => {
    posthog.capture("article_opened", {
      article_id: article.id,
      category,
      region,
      source_name: sourceName,
      bias_label: biasLabel,
    });
  };

  return (
    <Link
      href={`/article?id=${article.id}`}
      onClick={handleArticleOpen}
      className="block overflow-hidden rounded-[12px] border border-[var(--border)] bg-white shadow-[var(--shadow-md)] flex flex-col transition-all duration-200 hover:shadow-[var(--shadow-lg)] h-full"
    >
      {/* Image Area */}
      <div className="relative aspect-[1.5/1] overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center border-b border-[var(--border)]">
        {article.image_url ? (
          <img 
            src={article.image_url} 
            alt={article.title}
            className="w-full h-full object-cover"
          />
        ) : null}
        
        {/* SVG stylized pattern to represent visual media if image fails/absent */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10 bg-gradient-to-br from-neutral-100 to-neutral-200 -z-10">
          <svg viewBox="0 0 100 100" className="w-16 h-16 stroke-current fill-none" strokeWidth="1.5">
            <rect x="10" y="20" width="80" height="60" rx="6" />
            <circle cx="35" cy="42" r="7" />
            <path d="M10 65 L40 40 L65 60 L80 48 L90 58" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        
        {/* Info circular icon button - overlayed top right */}
        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/45 cursor-pointer">
          <InfoIcon />
        </div>

        {/* Floating Category Tag - overlayed bottom left */}
        <div className="absolute left-3 bottom-3 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-[var(--foreground)] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
          {category}
        </div>
      </div>

      {/* Card Details content area */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          {/* Source, Region & Date */}
          <div className="text-[11px] text-[var(--text-secondary)] font-medium tracking-wide flex flex-wrap items-center gap-1.5 select-none">
            <span className="text-[var(--foreground)] font-bold uppercase">{sourceName}</span>
            <span className="text-neutral-300">•</span>
            <span>{region}</span>
            <span className="text-neutral-300">•</span>
            <span>{timeAgo}</span>
          </div>

          {/* Title */}
          <h2 className="text-[16px] font-bold leading-snug text-[var(--foreground)] transition-colors duration-150 hover:text-blue-700 line-clamp-3">
            {article.title}
          </h2>
        </div>

        {/* Bias Meter & Insights footer */}
        <div className="mt-5 space-y-3">
          <BiasMeter left={left} center={center} right={right} showRuler={false} />
          
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-secondary)] select-none">
            <span className="capitalize">Framing: <strong className="text-[var(--foreground)]">{biasLabel}</strong></span>
            <span className="capitalize">Sentiment: <strong className="text-[var(--foreground)]">{sentiment}</strong></span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function UtilityBar() {
  return (
    <div className="bg-[var(--utility-bg)] text-[11px] text-white/88 select-none border-b border-white/5">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-4 sm:px-6 py-2.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
          <span className="border-r border-white/12 pr-3 sm:pr-4 font-medium">Browser Extension</span>
          <div className="flex items-center gap-2 sm:gap-3 text-white/72">
            <span>Theme:</span>
            <span className="text-white hover:text-white cursor-pointer transition">Light</span>
            <span className="hover:text-white cursor-pointer transition">Dark</span>
            <span className="hover:text-white cursor-pointer transition">Auto</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-4 text-white/72">
          <span>Monday, June 1, 2026</span>
          <span className="border-l border-white/12 pl-3 sm:pl-4 hover:text-white cursor-pointer transition">Set Location</span>
          <span className="flex items-center gap-1.5 border-l border-white/12 pl-3 sm:pl-4 hover:text-white cursor-pointer transition">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/30 text-[9px] font-bold">
              GL
            </span>
            International Edition
          </span>
        </div>
      </div>
    </div>
  );
}

export function MainNav() {
  const { isLoaded, user } = useUser();
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    if (!user) {
      if (identifiedUserId.current) {
        posthog.reset();
        identifiedUserId.current = null;
      }
      return;
    }

    if (identifiedUserId.current === user.id) {
      return;
    }

    if (identifiedUserId.current) {
      posthog.reset();
    }

    posthog.identify(user.id, {
      email: user.primaryEmailAddress?.emailAddress,
      first_name: user.firstName,
      last_name: user.lastName,
    });
    identifiedUserId.current = user.id;
  }, [isLoaded, user]);

  return (
    <header className="border-b border-[var(--border)] bg-[var(--background)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 sm:gap-6 px-4 sm:px-6 py-4 sm:py-5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[var(--foreground)] transition hover:bg-black/5"
            >
              <MenuIcon />
            </button>

            <Link href="/" aria-label="Biasly home">
              <BrandMark />
            </Link>
          </div>

          <div className="hidden items-center gap-9 lg:flex">
            <nav className="flex items-center gap-8 text-body-medium font-medium text-[var(--foreground)]">
              {navItems.map((item, index) => (
                <Link
                  key={item}
                  href="/"
                  className={`relative pb-2 transition hover:text-black ${index === 0 ? "font-bold" : "text-black/70"}`}
                >
                  {item}
                  {item === "For You" ? (
                    <span className="absolute right-[-8px] top-[1px] h-1.5 w-1.5 rounded-full bg-[var(--accent-dot)]" />
                  ) : null}
                  {index === 0 ? (
                    <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[var(--foreground)]" />
                  ) : null}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Show when="signed-out">
              <Link
                href="/sign-up"
                onClick={() => posthog.capture("auth_started", { method: "sign_up" })}
              >
                <button
                  type="button"
                  className="rounded-[8px] bg-[var(--foreground)] px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-body-small font-semibold text-white transition hover:bg-black shadow-sm cursor-pointer"
                >
                  Sign Up
                </button>
              </Link>
              <Link
                href="/sign-in"
                onClick={() => posthog.capture("auth_started", { method: "sign_in" })}
              >
                <button
                  type="button"
                  className="rounded-[8px] border border-[var(--border)] bg-white px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-body-small font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface)] shadow-sm cursor-pointer"
                >
                  Login
                </button>
              </Link>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </div>
        </div>

        {/* Categories / Topic chips navigation */}
        <nav className="flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 text-body-small scrollbar-hide select-none">
          <button
            type="button"
            aria-label="Scroll topics left"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface)] shadow-sm"
          >
            <ChevronIcon direction="left" />
          </button>

          {topicChips.map((chip) => (
            <button
              key={chip}
              type="button"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-medium text-[var(--foreground)] transition hover:bg-white hover:shadow-sm"
            >
              <span>{chip}</span>
              <PlusIcon />
            </button>
          ))}

          <button
            type="button"
            aria-label="Scroll topics right"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface)] shadow-sm"
          >
            <ChevronIcon />
          </button>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 bg-[var(--footer-bg)] text-white border-t border-neutral-800">
      <div className="mx-auto grid w-full max-w-[1280px] gap-12 px-6 py-16 lg:grid-cols-[1.25fr_repeat(3,minmax(0,0.8fr))]">
        <div>
          <BrandMark inverted />
          <p className="mt-5 max-w-[220px] text-body-medium leading-relaxed text-white/60">
            Balanced news coverage, powered by AI.
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-body-small font-bold tracking-wider uppercase text-white/80">Company</p>
          <div className="flex flex-col gap-2.5 text-body-small text-white/60">
            <Link href="/" className="hover:text-white transition">About</Link>
            <Link href="/" className="hover:text-white transition">Careers</Link>
            <Link href="/" className="hover:text-white transition">Press</Link>
            <Link href="/" className="hover:text-white transition">Contact</Link>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-body-small font-bold tracking-wider uppercase text-white/80">Help</p>
          <div className="flex flex-col gap-2.5 text-body-small text-white/60">
            <Link href="/" className="hover:text-white transition">Help Center</Link>
            <Link href="/" className="hover:text-white transition">Guides</Link>
            <Link href="/" className="hover:text-white transition">Privacy Policy</Link>
            <Link href="/" className="hover:text-white transition">Terms of Service</Link>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-body-small font-bold tracking-wider uppercase text-white/80">Connect</p>
          <div className="flex items-center gap-3">
            <SocialIcon label="X">
              <span className="text-xs font-bold">X</span>
            </SocialIcon>
            <SocialIcon label="LinkedIn">
              <span className="text-xs font-bold">in</span>
            </SocialIcon>
            <SocialIcon label="Instagram">
              <span className="text-xs font-bold">ig</span>
            </SocialIcon>
            <SocialIcon label="YouTube">
              <span className="text-xs font-bold">▶</span>
            </SocialIcon>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto w-full max-w-[1280px] px-6 py-6 text-caption text-white/40">
          © 2026 Biasly News. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export function HomePage({ articles = [] }: { articles?: ArticleWithSourceAndAnalysis[] }) {
  return (
    <main className="min-h-screen bg-[#F6F5F2] text-[var(--foreground)] flex flex-col justify-between">
      <div>
        <UtilityBar />
        <MainNav />

        <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 pb-8 pt-6 sm:pt-10">
          <div className="mb-8">
            <h1 className="text-h1 text-[var(--foreground)] leading-none select-none">
              Top News
            </h1>
          </div>

          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {articles.length > 0 ? (
              articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))
            ) : (
              <div className="col-span-full py-16 px-6 text-center text-neutral-500 bg-white rounded-xl border border-dashed border-neutral-300 shadow-sm">
                <p className="font-semibold text-lg mb-2">No analyzed articles found</p>
                <p className="text-sm text-neutral-400">
                  Please run the scraping and analysis pipeline to import and analyze live news.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
