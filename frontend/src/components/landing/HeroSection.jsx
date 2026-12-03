import { ArrowRight, CheckCircle2, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';

export default function HeroSection() {
  return (
    <section className="hero-section relative overflow-hidden border-b border-slate-200/80">
      {/* Subtle architectural grid & radial glow */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(circle at 75% 15%, rgba(37, 99, 235, 0.08), transparent 45%), radial-gradient(circle at 15% 80%, rgba(15, 29, 56, 0.06), transparent 40%)',
        }}
      />
      <div aria-hidden="true" className="hero-orb hero-orb-one" />
      <div aria-hidden="true" className="hero-orb hero-orb-two" />

      <div className="container-app relative z-10 py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column */}
          <div className="hero-copy lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/80 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
              <Sparkles className="sparkle-spin h-3.5 w-3.5" />
              Smart Lost &amp; Found for Campuses &amp; Communities
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-navy-950 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
              Reuniting lost belongings with{' '}
              <span className="bg-gradient-to-r from-navy-800 via-brand-600 to-sky-500 bg-clip-text text-transparent">
                smart verification.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              FindBack replaces scattered noticeboards and messy group chats with structured
              reporting, automatic possible-match suggestions, private ownership checks, and instant
              notifications.
            </p>

            {/* Primary CTAs */}
            <div className="hero-actions mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
              <Button to="/report-lost" variant="primary" size="lg">
                Report Lost Item
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/report-found" variant="secondary" size="lg">
                I Found Something
              </Button>
              <Button to="/browse" variant="ghost" size="lg" className="min-[420px]:col-span-2">
                <Search className="h-4 w-4" />
                Browse Listings
              </Button>
            </div>

            {/* Trust points */}
            <div className="mt-9 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
              {[
                'Deterministic match scoring',
                'Private verification Q&A',
                'Real-time claim updates',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: Product Preview Card */}
          <div className="hero-preview lg:col-span-6">
            <div className="hero-preview-card relative mx-auto max-w-lg rounded-3xl border border-slate-200/90 bg-slate-50/70 p-3 shadow-elevated sm:p-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                {/* Mock Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-white">
                      <Sparkles className="sparkle-spin h-4 w-4 text-brand-300" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                        Possible Match Engine
                      </p>
                      <p className="text-xs text-slate-500">Live comparison preview</p>
                    </div>
                  </div>
                  <Badge tone="found" className="match-score-pulse">92% Match</Badge>
                </div>

                {/* Comparison pair */}
                <div className="mt-4 space-y-3">
                  <div className="match-card match-card-lost rounded-xl border border-amber-200/70 bg-amber-50/40 p-3.5">
                    <div className="flex items-center justify-between">
                      <Badge tone="lost">Lost Report #104</Badge>
                      <span className="text-[11px] font-medium text-slate-500">Nov 28 · 3:15 PM</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-navy-900">
                      Navy Herschel Classic Backpack
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      Science Block · Lecture Hall 3
                    </p>
                  </div>

                  <div className="match-card match-card-found rounded-xl border border-brand-200/80 bg-brand-50/40 p-3.5">
                    <div className="flex items-center justify-between">
                      <Badge tone="found">Found Report #219</Badge>
                      <span className="text-[11px] font-medium text-slate-500">Nov 28 · 5:05 PM</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-navy-900">
                      Dark Blue Backpack w/ TI-84 Calculator
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-brand-600" />
                      Science Block Corridor Desk
                    </p>
                  </div>
                </div>

                {/* Scoring breakdown */}
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Why FindBack matched these reports
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                    {[
                      { label: 'Same Category', score: '+30 pts' },
                      { label: 'Keyword Overlap', score: '+32 pts' },
                      { label: 'Location Zone', score: '+17 pts' },
                      { label: 'Date Proximity', score: '+13 pts' },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="match-reason flex items-center justify-between rounded-lg border border-slate-200/70 bg-white px-2.5 py-1.5"
                      >
                        <span className="text-slate-600">{row.label}</span>
                        <span className="font-bold text-navy-900">{row.score}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Private verification footer */}
                <div className="mt-4 flex items-center justify-between rounded-xl bg-navy-900 px-4 py-3 text-white">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-brand-300" />
                    <span className="text-xs font-medium">
                      Private ownership prompt protects claimant identity
                    </span>
                  </div>
                  <span className="verified-pulse text-[11px] font-semibold text-brand-300">Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
