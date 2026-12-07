import { useRef, useEffect, useState, useCallback } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const supportsFineHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Spring-damped 3D perspective card with GPU-composited pointer tracking.
 * Promotes to will-change: transform only while interacting, keeping scrolling idle overhead zero.
 */
export const TiltCard3D = ({
  children,
  className = '',
  maxTilt = 4,
  scale = 1.008,
  shineOpacity = 0.2,
  perspective = 1100,
}) => {
  const cardRef = useRef(null);
  const shineRef = useRef(null);
  const frameRef = useRef(null);
  const stateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    targetScale: 1,
    currentScale: 1,
    shineX: 50,
    shineY: 50,
    active: false,
  });

  useEffect(() => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion() || !supportsFineHover()) return undefined;

    const tick = () => {
      const s = stateRef.current;
      const ease = 0.16;
      s.currentX += (s.targetX - s.currentX) * ease;
      s.currentY += (s.targetY - s.currentY) * ease;
      s.currentScale += (s.targetScale - s.currentScale) * ease;

      el.style.transform = `perspective(${perspective}px) rotateX(${s.currentX.toFixed(3)}deg) rotateY(${s.currentY.toFixed(3)}deg) scale3d(${s.currentScale.toFixed(4)}, ${s.currentScale.toFixed(4)}, 1)`;

      if (shineRef.current) {
        shineRef.current.style.opacity = s.active ? String(shineOpacity) : '0';
        shineRef.current.style.background = `radial-gradient(280px circle at ${s.shineX}% ${s.shineY}%, rgba(255, 255, 255, 0.92), rgba(245, 158, 11, 0.09) 45%, transparent 72%)`;
      }

      const settled =
        !s.active &&
        Math.abs(s.currentX) < 0.015 &&
        Math.abs(s.currentY) < 0.015 &&
        Math.abs(s.currentScale - 1) < 0.0004;

      if (settled) {
        el.style.transform = '';
        el.style.willChange = 'auto';
        frameRef.current = null;
      } else {
        frameRef.current = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!frameRef.current) {
        el.style.willChange = 'transform';
        frameRef.current = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const clampedX = Math.max(0, Math.min(1, px));
      const clampedY = Math.max(0, Math.min(1, py));

      stateRef.current.targetX = (0.5 - clampedY) * (maxTilt * 2);
      stateRef.current.targetY = (clampedX - 0.5) * (maxTilt * 2);
      stateRef.current.targetScale = scale;
      stateRef.current.shineX = Math.round(clampedX * 100);
      stateRef.current.shineY = Math.round(clampedY * 100);
      stateRef.current.active = true;
      startLoop();
    };

    const onPointerLeave = () => {
      stateRef.current.targetX = 0;
      stateRef.current.targetY = 0;
      stateRef.current.targetScale = 1;
      stateRef.current.active = false;
      startLoop();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      el.style.transform = '';
      el.style.willChange = 'auto';
    };
  }, [maxTilt, scale, shineOpacity, perspective]);

  return (
    <div
      ref={cardRef}
      className={`relative ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        ref={shineRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 z-20"
      />
      {children}
    </div>
  );
};

/**
 * Scroll-triggered butter-smooth entrance using IntersectionObserver.
 * Triggers cleanly ahead of fast scroll and drops transform/will-change immediately on settle.
 */
export const Reveal3D = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.04, rootMargin: '60px 0px 40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: visible ? 'none' : 'translate3d(0, 14px, 0) scale3d(0.985, 0.985, 1)',
        opacity: visible ? 1 : 0,
      }}
      className={`transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Hook that smoothly tracks an active button's offset and size inside a nav/tablist container
 * so an indicator bar or pill can glide smoothly with GPU transform between active tabs.
 */
export function useSlidingIndicator(activeKey, deps = []) {
  const containerRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ x: 0, y: 0, width: 0, height: 0, ready: false });

  const setItemRef = useCallback((key) => (node) => {
    if (node) {
      itemRefs.current.set(key, node);
    } else {
      itemRefs.current.delete(key);
    }
  }, []);

  const measure = useCallback(() => {
    const el = itemRefs.current.get(activeKey);
    const parent = containerRef.current;
    if (!el || !parent) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    setIndicator({
      x: el.offsetLeft,
      y: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      ready: true,
    });
  }, [activeKey]);

  useEffect(() => {
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [measure, ...deps]);

  return { containerRef, setItemRef, indicator };
}
