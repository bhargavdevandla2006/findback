import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Package, Search, ShieldCheck, Sparkles } from 'lucide-react';
import Button from '../common/Button';

const HeroScene = lazy(() => import('./HeroScene'));

const SCENE_ITEMS = ['Keys', 'Headphones', 'Backpack', 'Wallet', 'Bottle', 'Phone'];

class SceneErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('The 3D hero scene could not be rendered. Showing the static fallback.', error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function HeroSceneFallback() {
  return (
    <div className="hero-scene-fallback" aria-hidden="true">
      {SCENE_ITEMS.map((item, index) => (
        <div className={`hero-scene-fallback-item hero-scene-item-${index + 1}`} key={item}>
          <span className="hero-scene-fallback-shape" />
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

function HeroScenePanel() {
  const stageRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateScenePreference = () => {
      const hasWebGL = typeof window.WebGLRenderingContext !== 'undefined';
      const saveData = Boolean(navigator.connection && navigator.connection.saveData);
      const lowPowerDevice = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2;
      setMotionEnabled(!motionPreference.matches && hasWebGL && !saveData && !lowPowerDevice);
    };

    updateScenePreference();
    motionPreference.addEventListener('change', updateScenePreference);

    return () => motionPreference.removeEventListener('change', updateScenePreference);
  }, []);

  useEffect(() => {
    if (!motionEnabled || sceneReady || !stageRef.current) return undefined;

    if (!('IntersectionObserver' in window)) {
      setSceneReady(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSceneReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px' },
    );

    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [motionEnabled, sceneReady]);

  const handlePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRef.current.x = (event.clientX - bounds.left) / bounds.width - 0.5;
    pointerRef.current.y = (event.clientY - bounds.top) / bounds.height - 0.5;
  };

  const resetPointer = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  const fallback = <HeroSceneFallback />;

  return (
    <div className="hero-preview-card relative mx-auto max-w-lg rounded-3xl border border-white/15 bg-white/[0.04] p-3 shadow-2xl backdrop-blur-sm sm:p-4">
      <div className="hero-preview-surface rounded-2xl border p-5 sm:p-6">
        <div className="hero-scene-heading">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Everyday things, found again
            </p>
            <p className="mt-1 text-lg font-bold text-neutral-900">Recovery in motion</p>
          </div>
          <span className="hero-scene-mark">FINDBACK / 01</span>
        </div>

        <div
          className="hero-scene-stage"
          onPointerLeave={resetPointer}
          onPointerMove={handlePointerMove}
          ref={stageRef}
          role="img"
          aria-label="Floating 3D keys, headphones, backpack, wallet, bottle, and smartphone"
        >
          {motionEnabled && sceneReady ? (
            <SceneErrorBoundary fallback={fallback}>
              <Suspense fallback={fallback}>
                <HeroScene pointerRef={pointerRef} />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            fallback
          )}
        </div>

        <div className="hero-process-strip" aria-label="Recovery process">
          <div className="hero-process-step">
            <Package className="h-4 w-4" />
            <span>Report</span>
          </div>
          <ArrowRight className="hero-process-arrow" aria-hidden="true" />
          <div className="hero-process-step">
            <Search className="h-4 w-4" />
            <span>Match</span>
          </div>
          <ArrowRight className="hero-process-arrow" aria-hidden="true" />
          <div className="hero-process-step">
            <ShieldCheck className="h-4 w-4" />
            <span>Return</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="hero-section relative isolate overflow-hidden border-b border-neutral-800">
      <div aria-hidden="true" className="hero-orb hero-orb-one" />
      <div aria-hidden="true" className="hero-orb hero-orb-two" />

      <div className="container-app relative z-10 py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="hero-copy lg:col-span-6">
            <div className="hero-eyebrow inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              A smarter way to recover what matters
            </div>

            <h1 className="mt-5 max-w-xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.05]">
              Lost it? <span className="hero-heading-accent">Let&apos;s bring it back.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              FindBack helps reconnect lost belongings with their rightful owners through a smarter
              community-driven Lost &amp; Found platform.
            </p>

            <div className="hero-actions mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
              <Button
                to="/browse"
                variant="secondary"
                size="lg"
                className="!border-white !bg-white !text-black hover:!bg-neutral-200"
              >
                Explore Items
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                to="/report-lost"
                variant="secondary"
                size="lg"
                className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20"
              >
                Report an Item
              </Button>
            </div>

            <div className="mt-9 grid gap-3 border-t border-white/15 pt-6 sm:grid-cols-3">
              {[
                'Real community reports',
                'Private ownership checks',
                'Live recovery updates',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-medium text-neutral-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-neutral-100" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-preview lg:col-span-6">
            <HeroScenePanel />
          </div>
        </div>
      </div>
    </section>
  );
}
