import { BellRing, Database, Lock, Sparkles } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Zero-AI Match Scoring',
    subtitle: 'Weighted category, keyword, location & date engine',
  },
  {
    icon: Lock,
    title: 'Private Claim Verification',
    subtitle: 'Hidden ownership answers reviewed only by finder/admin',
  },
  {
    icon: BellRing,
    title: 'Real-Time Alerts',
    subtitle: 'Socket.IO live updates paired with Nodemailer emails',
  },
  {
    icon: Database,
    title: 'Supabase PostgreSQL Core',
    subtitle: 'Normalized 7-table schema with ACID claim transactions',
  },
];

export default function StatsBand() {
  return (
    <section className="motion-section border-b border-neutral-800 bg-black py-10 text-white">
      <div className="container-app grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ icon: Icon, title, subtitle }) => (
          <div key={title} className="motion-card flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
