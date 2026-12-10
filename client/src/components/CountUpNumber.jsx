import { useEffect, useRef, useState } from 'react';

export default function CountUpNumber({ target = 0, suffix = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(target);
  const lastTargetRef = useRef(null);

  useEffect(() => {
    const numericTarget = Number(target) || 0;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || lastTargetRef.current === numericTarget) {
      setDisplay(numericTarget);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setDisplay(numericTarget);
      lastTargetRef.current = numericTarget;
      return;
    }

    const runAnimation = () => {
      lastTargetRef.current = numericTarget;
      const duration = 750;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * numericTarget));
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        runAnimation();
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}
