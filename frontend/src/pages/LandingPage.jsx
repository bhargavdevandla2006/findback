import PublicLayout from '../layouts/PublicLayout';
import HeroSection from '../components/landing/HeroSection';
import StatsBand from '../components/landing/StatsBand';
import HowItWorks from '../components/landing/HowItWorks';
import FeaturesGrid from '../components/landing/FeaturesGrid';
import RecentPreviewSection from '../components/landing/RecentPreviewSection';
import RoleSpotlight from '../components/landing/RoleSpotlight';
import CtaSection from '../components/landing/CtaSection';

export default function LandingPage() {
  return (
    <PublicLayout>
      <HeroSection />
      <StatsBand />
      <HowItWorks />
      <FeaturesGrid />
      <RecentPreviewSection />
      <RoleSpotlight />
      <CtaSection />
    </PublicLayout>
  );
}
