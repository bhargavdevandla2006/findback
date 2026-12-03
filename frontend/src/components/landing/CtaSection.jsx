import { ArrowRight } from 'lucide-react';
import Button from '../common/Button';

export default function CtaSection() {
  return (
    <section className="motion-section py-16 sm:py-20">
      <div className="container-app">
        <div className="cta-panel relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-brand-700 px-6 py-12 text-white shadow-elevated sm:px-12 sm:py-16">
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">
                Ready for Campus &amp; Community Use
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Make lost &amp; found recovery fast, transparent, and verifiable.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-100/90 sm:text-base">
                Create a Student or Finder account to report belongings, inspect smart matches,
                and stay updated with instant notifications.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                to="/register"
                size="lg"
                className="bg-white text-navy-950 hover:bg-blue-50"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                to="/browse"
                size="lg"
                className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Explore Directory
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
