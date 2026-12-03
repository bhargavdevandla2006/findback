import {
  BarChart3,
  Bell,
  Camera,
  MessageSquareLock,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import SectionHeader from '../common/SectionHeader';

const FEATURES = [
  {
    icon: SearchCheck,
    title: 'Smart Possible-Match Engine',
    description:
      'Pure JavaScript matching compares category, keyword overlap, location tokens, and date distance to rank likely matches transparently.',
  },
  {
    icon: ShieldAlert,
    title: 'Private Ownership Verification',
    description:
      'Finders can attach a secret verification prompt (e.g., wallpaper, serial suffix, contents) so only the true owner can pass review.',
  },
  {
    icon: Bell,
    title: 'Instant Socket.IO & Email Alerts',
    description:
      'Get notified live in-app and via Nodemailer email whenever a claim arrives, changes status, or a possible match is detected.',
  },
  {
    icon: Camera,
    title: 'Validated Photo Uploads',
    description:
      'Upload item photos safely with Multer type/size validation and Cloudinary storage to prevent broken links and oversized payloads.',
  },
  {
    icon: MessageSquareLock,
    title: 'Scoped Recovery Messaging',
    description:
      'Coordinate pickup times inside item-linked conversation threads without exposing personal phone numbers publicly.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Recovery Tracking',
    description:
      'Visualize lost vs. found trends, active claims, and return rates with interactive Recharts dashboards for users and admins.',
  },
];

export default function FeaturesGrid() {
  return (
    <section id="features" className="motion-section border-y border-slate-200/80 bg-white/65 py-20 backdrop-blur-sm sm:py-24">
      <div className="container-app">
        <SectionHeader
          eyebrow="Capabilities"
          title="Everything needed to run a trusted Lost & Found"
          description="Clean workflows for reporters paired with strict backend validation, parameterized SQL queries, and role-based access control."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="motion-card group rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-card"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105">
                <Icon className="h-5 w-5 text-brand-300" />
              </div>
              <h3 className="mt-5 text-base font-bold text-navy-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
