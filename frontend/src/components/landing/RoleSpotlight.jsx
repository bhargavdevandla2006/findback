import { GraduationCap, HandHelping, ShieldCheck } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';

const ROLES = [
  {
    icon: GraduationCap,
    role: 'Student',
    badge: 'Public Registration',
    summary: 'Report missing belongings quickly, browse found items, and submit verified ownership claims.',
    permissions: [
      'Post lost & found reports with photos',
      'Inspect automatic possible-match suggestions',
      'Submit private verification answers on claims',
      'Track personal reports and real-time alerts',
    ],
  },
  {
    icon: HandHelping,
    role: 'Finder',
    badge: 'Public Registration',
    summary: 'Safely log found items for your campus or neighborhood and verify true owners before handoff.',
    permissions: [
      'Attach hidden verification questions to found posts',
      'Review incoming ownership claims & proof notes',
      'Approve or reject claims with audit notes',
      'Message approved claimants to coordinate pickup',
    ],
  },
  {
    icon: ShieldCheck,
    role: 'Admin',
    badge: 'Provisioned Internally',
    summary: 'Oversee platform integrity, manage categories and user accounts, and track recovery analytics.',
    permissions: [
      'Protected accounts (blocked from public signup)',
      'Moderate item listings & resolve disputed claims',
      'Create and manage item categories',
      'View platform-wide Recharts recovery insights',
    ],
  },
];

export default function RoleSpotlight() {
  return (
    <section id="roles" className="motion-section border-t border-violet-100 bg-violet-100/55 py-20 backdrop-blur-sm sm:py-24">
      <div className="container-app">
        <SectionHeader
          eyebrow="Role-Based Access"
          title="Tailored workflows for every member"
          description="Strict backend role enforcement ensures students, finders, and administrators see the exact tools and private data they are authorized to access."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {ROLES.map(({ icon: Icon, role, badge, summary, permissions }) => (
            <div key={role} className="motion-card surface-card-hover flex flex-col p-7">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <Icon className="h-5 w-5 text-brand-300" />
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600">
                  {badge}
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-navy-900">{role}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{summary}</p>

              <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                {permissions.map((perm) => (
                  <li key={perm} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
