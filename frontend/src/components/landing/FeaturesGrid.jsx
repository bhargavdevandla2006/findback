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

const FEATURE_TONES = [
  { card: 'border-sky-100 bg-sky-50/80 hover:border-sky-200', icon: 'bg-sky-100 text-sky-700' },
  { card: 'border-violet-100 bg-violet-50/80 hover:border-violet-200', icon: 'bg-violet-100 text-violet-700' },
  { card: 'border-emerald-100 bg-emerald-50/80 hover:border-emerald-200', icon: 'bg-emerald-100 text-emerald-700' },
  { card: 'border-amber-100 bg-amber-50/80 hover:border-amber-200', icon: 'bg-amber-100 text-amber-700' },
  { card: 'border-rose-100 bg-rose-50/80 hover:border-rose-200', icon: 'bg-rose-100 text-rose-700' },
  { card: 'border-cyan-100 bg-cyan-50/80 hover:border-cyan-200', icon: 'bg-cyan-100 text-cyan-700' },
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
          {FEATURES.map(({ icon: Icon, title, description }, index) => (
            <div
              key={title}
              className={`motion-card group rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-card ${FEATURE_TONES[index].card}`}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105 ${FEATURE_TONES[index].icon}`}>
                <Icon className="h-5 w-5" />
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
