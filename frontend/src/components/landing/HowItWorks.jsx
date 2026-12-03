import { CheckCircle2, FilePlus2, GitCompareArrows } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';

const STEPS = [
  {
    step: '01',
    icon: FilePlus2,
    title: 'Submit a Structured Report',
    description:
      'Log a lost or found item in under a minute with category, campus/community location, date, photo evidence, and an optional private verification question.',
  },
  {
    step: '02',
    icon: GitCompareArrows,
    title: 'Review Automatic Possible Matches',
    description:
      'FindBack compares opposite-type listings across category, description keywords, zone, and timeframe—surfacing top match percentages and clear reasons.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Verify Ownership & Return Safely',
    description:
      'Claimants answer the private prompt, finders or admins review evidence, real-time notifications fire, and direct messaging coordinates the handoff.',
  },
];

const STEP_TONES = [
  { card: 'border-sky-100 bg-sky-50/75', icon: 'bg-sky-100 text-sky-700 ring-sky-200' },
  { card: 'border-violet-100 bg-violet-50/75', icon: 'bg-violet-100 text-violet-700 ring-violet-200' },
  { card: 'border-emerald-100 bg-emerald-50/75', icon: 'bg-emerald-100 text-emerald-700 ring-emerald-200' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="motion-section py-20 sm:py-24">
      <div className="container-app">
        <SectionHeader
          eyebrow="Workflow"
          title="From misplaced to returned in three clear steps"
          description="Built around real campus and community lost-and-found desks so every report leads to a verifiable, auditable handoff."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, title, description }, index) => (
            <div
              key={step}
              className={`motion-card surface-card-hover relative p-7 ${STEP_TONES[index].card}`}
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${STEP_TONES[index].icon}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="font-display text-3xl font-extrabold text-slate-200">{step}</span>
              </div>
              <h3 className="mt-6 text-lg font-bold text-navy-900">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
