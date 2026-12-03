import { useEffect } from 'react';

export default function MotionEffects() {
  useEffect(() => {
    const root = document.getElementById('root') || document.body;

    if (!('IntersectionObserver' in window)) {
      root.querySelectorAll('.motion-card, .motion-section').forEach((element) => {
        element.classList.add('is-visible');
      });
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    const observeCards = (node) => {
      if (!(node instanceof Element)) return;
      if (node.matches('.motion-card, .motion-section')) observer.observe(node);
      node
        .querySelectorAll('.motion-card, .motion-section')
        .forEach((element) => observer.observe(element));
    };

    root
      .querySelectorAll('.motion-card, .motion-section')
      .forEach((element) => observer.observe(element));

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeCards));
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
