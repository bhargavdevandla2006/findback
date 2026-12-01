import { ArrowLeft } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <section className="container-app py-24 text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-brand-600">404</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-7">
          <Button to="/" variant="primary">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
