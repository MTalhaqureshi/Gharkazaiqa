import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Rotate3d, ShoppingBag, ShieldCheck, Check, ChefHat, Clock } from 'lucide-react';
import { KitchenStamp } from './BrandMark';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const supportsFineHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const TiffinStage3D = ({ meal, onQuickAdd, onInspectMeal }) => {
  const stageRef = useRef(null);
  const tiltPlaneRef = useRef(null);
  const shineRef = useRef(null);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const plane = tiltPlaneRef.current;
    if (!stage || !plane || prefersReducedMotion() || !supportsFineHover()) return undefined;

    let rafId = null;
    const state = { trx: 0, try: 0, crx: 0, cry: 0, gx: 50, gy: 35, cgx: 50, cgy: 35, active: false };

    const update = () => {
      const k = 0.14;
      state.crx += (state.trx - state.crx) * k;
      state.cry += (state.try - state.cry) * k;
      state.cgx += (state.gx - state.cgx) * 0.18;
      state.cgy += (state.gy - state.cgy) * 0.18;

      plane.style.transform = `rotateX(${state.crx.toFixed(3)}deg) rotateY(${state.cry.toFixed(3)}deg)`;

      if (shineRef.current) {
        shineRef.current.style.opacity = state.active ? '0.45' : '0';
        shineRef.current.style.background = `radial-gradient(380px circle at ${state.cgx.toFixed(1)}% ${state.cgy.toFixed(1)}%, rgba(255, 255, 255, 0.42), transparent 65%)`;
      }

      const done =
        !state.active &&
        Math.abs(state.crx) < 0.02 &&
        Math.abs(state.cry) < 0.02;

      if (done) {
        plane.style.transform = '';
        plane.style.willChange = 'auto';
        if (shineRef.current) shineRef.current.style.opacity = '0';
        rafId = null;
      } else {
        rafId = requestAnimationFrame(update);
      }
    };

    const kick = () => {
      if (!rafId) {
        plane.style.willChange = 'transform';
        rafId = requestAnimationFrame(update);
      }
    };

    const onMove = (e) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      state.trx = (0.5 - ny) * 10;
      state.try = (nx - 0.5) * 11;
      state.gx = nx * 100;
      state.gy = ny * 100;
      state.active = true;
      kick();
    };

    const onLeave = () => {
      state.trx = 0;
      state.try = 0;
      state.active = false;
      kick();
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
      plane.style.transform = '';
      plane.style.willChange = 'auto';
    };
  }, []);

  const chefName = meal.cook?.name || 'Local home chef';

  return (
    <div ref={stageRef} className="relative py-3 px-1 sm:px-3 perspective-stage">
      <div
        ref={tiltPlaneRef}
        className="relative preserve-3d"
      >
        {/* Depth Layer 1 (Back Coaster / Blueprint Mat): Z = -26px */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -inset-3 rounded-3xl bg-paper-raised border border-brand-saffron/[0.14] shadow-sm pointer-events-none"
          style={{
            transform: 'translateZ(-28px) rotate(-1.6deg)',
            backgroundImage:
              'radial-gradient(rgba(194,65,12,0.12) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div className="absolute bottom-3 left-5 font-mono text-[10px] text-paper-muted tracking-wider">
            27.7052° N · 68.8574° E · SUKKUR
          </div>
          <div className="absolute -bottom-5 -right-5 opacity-75 pointer-events-none">
            <KitchenStamp size={92} />
          </div>
        </div>

        {/* Depth Layer 2: Flippable 3D Tiffin Slip (Front <-> Back) */}
        <div
          className="relative preserve-3d transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* ── FRONT FACE ── */}
          <div className="backface-hidden bg-paper-card paper-grain border border-[#1F140E]/[0.1] rounded-2xl shadow-lg overflow-hidden relative">
            {/* Specular Light Reflection updated on GPU rAF without React re-renders */}
            <div
              ref={shineRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300"
            />

            {/* Receipt Header */}
            <div className="px-5 py-3.5 border-b border-[#1F140E]/[0.08] flex items-center justify-between bg-paper-raised/65 relative z-10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-basil" aria-hidden="true" />
                <span className="text-xs font-medium text-paper-ink">Today’s tiffin slip</span>
              </div>

              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                aria-pressed={isFlipped}
                className="inline-flex items-center gap-1.5 text-[11px] font-mono text-paper-secondary hover:text-brand-saffron bg-paper-card border border-[#1F140E]/[0.12] px-2.5 py-1 rounded-md transition-[color,border-color,transform] duration-200 active:scale-[0.97]"
              >
                <Rotate3d size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>Kitchen seal</span>
              </button>
            </div>

            {/* Food Frame */}
            <div className="relative h-56 sm:h-64 overflow-hidden bg-paper-raised">
              {meal._id ? (
                <button
                  type="button"
                  onClick={() => onInspectMeal && onInspectMeal(meal)}
                  aria-label={`View details for ${meal.title}`}
                  className="w-full h-full block text-left"
                >
                  <img
                    src={meal.imageUrl}
                    alt={meal.title}
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
                  />
                </button>
              ) : (
                <img
                  src={meal.imageUrl}
                  alt={meal.title}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              )}

              {/* Subtle Animated Culinary Vapor SVG Overlay */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 48"
                className="pointer-events-none absolute bottom-2 left-4 w-24 h-10 opacity-75 drop-shadow"
              >
                <path
                  d="M24 44 C19 32, 29 22, 24 8"
                  stroke="#FFFBF5"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                  className="animate-vapor"
                />
                <path
                  d="M44 44 C39 30, 49 20, 44 6"
                  stroke="#FFFBF5"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  fill="none"
                  className="animate-vapor-delay"
                />
              </svg>

              {/* Bottom gradient vignette strictly dark neutral for clean legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1F140E]/55 to-transparent"
              />
              <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-white/95">
                <span className="bg-[#1F140E]/65 px-2.5 py-1 rounded-md">
                  Cooked fresh · Cash on delivery
                </span>
              </div>
            </div>

            {/* Dish Info */}
            <div className="p-5 space-y-4 relative z-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-medium text-paper-ink leading-snug">
                    {meal.title}
                  </h2>
                  <p className="text-xs text-paper-muted mt-0.5 flex items-center gap-1.5">
                    <ChefHat size={13} strokeWidth={1.5} aria-hidden="true" className="text-brand-saffron" />
                    <span>Prepared by {chefName}</span>
                  </p>
                </div>
                <span className="font-mono text-base font-medium text-brand-goldInk bg-brand-goldSoft border border-brand-gold/30 tabular-nums shrink-0 px-2.5 py-1 rounded-lg">
                  Rs. {meal.price}
                </span>
              </div>

              <p className="text-[13px] text-paper-secondary leading-relaxed line-clamp-2">
                {meal.description}
              </p>

              <div className="tiffin-ticket-perf pt-3.5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-brand-saffronHover tabular-nums">
                  <Clock size={12} strokeWidth={1.5} aria-hidden="true" />
                  <span>10m free cancel</span>
                </span>
                {meal._id ? (
                  <button
                    type="button"
                    onClick={() => onQuickAdd(meal)}
                    className="inline-flex items-center gap-1.5 bg-brand-saffron hover:bg-brand-saffronHover text-white px-4 py-2 rounded-lg text-xs font-medium transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] shadow-xs"
                  >
                    <ShoppingBag size={14} strokeWidth={1.5} aria-hidden="true" />
                    <span>Add to cart</span>
                  </button>
                ) : (
                  <Link
                    to="/menu"
                    className="inline-flex items-center gap-1.5 bg-brand-saffron hover:bg-brand-saffronHover text-white px-4 py-2 rounded-lg text-xs font-medium transition-[background-color,transform] duration-200 active:scale-[0.97] shadow-xs"
                  >
                    <span>Open menu</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* ── BACK FACE (3D Flip Provenance & Hygiene Ledger) ── */}
          <div
            className="backface-hidden rotate-y-180 absolute inset-0 bg-paper-card paper-grain border border-[#1F140E]/[0.12] rounded-2xl shadow-lg p-6 flex flex-col justify-between"
            aria-hidden={!isFlipped}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#1F140E]/[0.08]">
                <div className="flex items-center gap-2 text-brand-basil">
                  <ShieldCheck size={18} strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider font-medium">
                    Kitchen Hygiene Ledger
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFlipped(false)}
                  aria-pressed={!isFlipped}
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono text-paper-secondary hover:text-brand-saffron bg-paper-raised border border-[#1F140E]/[0.1] px-2.5 py-1 rounded-md transition-[color,background-color,transform] duration-200 active:scale-[0.97]"
                >
                  <Rotate3d size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>Front view</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 my-5">
                <div>
                  <p className="text-xs text-paper-muted">Batch Dish</p>
                  <h3 className="text-lg font-medium text-paper-ink leading-tight mt-0.5">
                    {meal.title}
                  </h3>
                  <p className="text-xs text-brand-saffron mt-1">Chef {chefName}</p>
                </div>
                <KitchenStamp size={76} className="shrink-0" />
              </div>

              <ul className="space-y-2.5 text-xs text-paper-secondary tiffin-divider pt-4">
                {[
                  'Filtered water & home-kitchen spices only',
                  'Single-batch preparation, never reheated',
                  'Tamper-sealed pack straight to your room',
                  'Co-founder audited in Sukkur hostels',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-brand-basilSoft text-brand-basil flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={11} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="tiffin-ticket-perf pt-4 flex items-center justify-between gap-3">
              <span className="text-[11px] text-paper-muted">
                Talha Qureshi · Nazakat Ali · Irfan Ali
              </span>
              {meal._id ? (
                <button
                  type="button"
                  onClick={() => onQuickAdd(meal)}
                  className="inline-flex items-center gap-1.5 bg-brand-saffron hover:bg-brand-saffronHover text-white px-4 py-2 rounded-lg text-xs font-medium transition-[background-color,transform] duration-200 active:scale-[0.97] shrink-0"
                >
                  <ShoppingBag size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>Order Rs. {meal.price}</span>
                </button>
              ) : (
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-1.5 bg-brand-saffron hover:bg-brand-saffronHover text-white px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 shrink-0"
                >
                  <span>Browse menu</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Depth Layer 3 (Floating Front Elevation Tag on Desktop): Z = 26px */}
        {!isFlipped && (
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-2 absolute -top-3 right-5 z-30 bg-paper-ink text-white px-3 py-1.5 rounded-lg shadow-md border border-[#FFFBF5]/15 font-mono text-[11px] pointer-events-none"
            style={{
              transform: 'translateZ(26px)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
            <span>Morning Batch Ready</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TiffinStage3D;
