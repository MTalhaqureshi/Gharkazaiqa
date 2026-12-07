import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, ShoppingCart } from 'lucide-react';
import { useContext, useEffect, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import BrandMark from './BrandMark';
import { useSlidingIndicator } from './MotionPrimitives';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { totalItems } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();
  const progressRef = useRef(null);
  const { containerRef, setItemRef, indicator } = useSlidingIndicator(location.pathname, [!!user]);

  useEffect(() => {
    let rafId = null;
    const syncScroll = () => {
      rafId = null;
      const bar = progressRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const ratio = maxScroll > 20 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  const navLinkCls = (path) =>
    `relative z-10 px-3 py-1.5 rounded-lg text-[14px] transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
      isActive(path)
        ? 'text-brand-saffron font-medium'
        : 'text-paper-secondary hover:text-paper-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 h-16 bg-paper-bg/[0.96] backdrop-blur-xs border-b border-[#1F140E]/[0.08] transform-gpu">
      <div className="container mx-auto h-full px-4 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link to="/" className="flex items-center gap-3 text-paper-ink group rounded-lg py-1">
          <BrandMark size={34} className="shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
          <div className="leading-none">
            <span className="text-[17px] font-semibold tracking-tight text-paper-ink block">
              Ghar Ka Zaiqa
            </span>
            <span className="text-[11px] font-mono text-paper-muted hidden sm:block mt-0.5">
              Sukkur home kitchens
            </span>
          </div>
        </Link>

        {/* Desktop Navigation with Sliding Indicator Pill */}
        <nav ref={containerRef} aria-label="Primary navigation" className="hidden md:flex items-center gap-1 relative py-1">
          <span
            aria-hidden="true"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.x}px, 0, 0)`,
              opacity: indicator.ready ? 1 : 0,
            }}
            className="absolute left-0 top-1 bottom-1 rounded-lg bg-paper-raised transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
          />
          <Link ref={setItemRef('/')} to="/" className={navLinkCls('/')}>
            Home
          </Link>
          <Link ref={setItemRef('/menu')} to="/menu" className={navLinkCls('/menu')}>
            Daily menu
          </Link>
          <Link ref={setItemRef('/cooks')} to="/cooks" className={navLinkCls('/cooks')}>
            Our cooks
          </Link>
          {user && (
            <Link ref={setItemRef('/myorders')} to="/myorders" className={navLinkCls('/myorders')}>
              My orders
            </Link>
          )}
          {user && user.role === 'admin' && (
            <a
              href="https://gharkazaiqa-admin.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 ml-2 px-3 py-1.5 rounded-lg text-[13px] font-medium text-brand-goldInk bg-brand-goldSoft hover:bg-[#FDE68A] transition-colors duration-200"
            >
              Admin portal
            </a>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            aria-label={`View cart (${totalItems} item${totalItems === 1 ? '' : 's'})`}
            className="relative flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-lg text-[14px] text-paper-ink hover:bg-paper-raised transition-colors duration-150"
          >
            <ShoppingCart size={18} strokeWidth={1.5} aria-hidden="true" className="text-paper-secondary" />
            <span className="hidden sm:inline font-medium">Cart</span>
            <span className="sr-only" role="status" aria-atomic="true">
              {totalItems > 0 ? `${totalItems} item${totalItems === 1 ? '' : 's'} in cart` : 'Cart is empty'}
            </span>
            {totalItems > 0 && (
              <span aria-hidden="true" className="font-mono text-[12px] font-medium tabular-nums bg-brand-saffron text-white px-1.5 py-0.5 rounded-md leading-none">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#1F140E]/[0.08]">
              <Link
                to="/myorders"
                className="flex items-center gap-2 px-2.5 py-1.5 min-h-[40px] rounded-lg text-[13px] font-medium text-paper-ink hover:bg-paper-raised transition-colors duration-150"
                title={user.name}
              >
                <span aria-hidden="true" className="w-6 h-6 rounded-full bg-brand-saffron text-white text-[11px] font-medium flex items-center justify-center">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
                <span className="max-w-[96px] truncate hidden sm:inline">
                  {user.name?.split(' ')[0]}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                aria-label="Sign out"
                className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-paper-muted hover:text-[#DC2626] hover:bg-paper-raised transition-colors duration-150"
              >
                <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-[#1F140E]/[0.08]">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-[14px] font-medium text-paper-secondary hover:text-paper-ink transition-colors duration-150"
              >
                Sign in
              </Link>
              <Link
                to="/menu"
                className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg text-[13px] font-medium bg-brand-saffron text-white hover:bg-brand-saffronHover transition-[background-color,transform] duration-150 active:scale-98 shadow-xs"
              >
                Order meal
              </Link>
            </div>
          )}
        </div>
      </div>
      <div
        ref={progressRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)' }}
        className="h-[1.5px] w-full bg-brand-saffron/70 origin-left pointer-events-none"
      />
    </header>
  );
};

export default Navbar;
