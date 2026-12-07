import { useState, useContext, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, Utensils, ShoppingCart, ShoppingBag, User, LogOut, ChefHat, ExternalLink, X, Download } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { useModalFocus } from '../hooks/useModalFocus';

const BottomNav = () => {
  const { user, logout } = useContext(AuthContext);
  const { totalItems } = useContext(CartContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [showProfileSheet, setShowProfileSheet] = useState(false);
  const drawerRef = useRef(null);

  useModalFocus(showProfileSheet, () => setShowProfileSheet(false), drawerRef);

  const handleNavClick = () => setShowProfileSheet(false);

  const navItems = [
    { to: '/', label: 'Home', icon: Home, exact: true },
    { to: '/menu', label: 'Menu', icon: Utensils },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: totalItems > 0 ? totalItems : null },
    { to: user ? '/myorders' : '/login', label: 'Orders', icon: ShoppingBag, activeOn: ['/myorders'] },
    { isProfile: true, label: user ? (user.name ? user.name.split(' ')[0] : 'Account') : 'Sign in', icon: User },
  ];

  const isCurrentActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    if (item.activeOn) return item.activeOn.includes(location.pathname);
    if (item.to) return location.pathname.startsWith(item.to);
    return false;
  };

  const activeIndex = showProfileSheet
    ? navItems.length - 1
    : navItems.findIndex((item) => !item.isProfile && isCurrentActive(item));

  return (
    <>
      {showProfileSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Account navigation drawer"
          className="fixed inset-0 z-50 md:hidden flex flex-col justify-end"
        >
          <div
            className="fixed inset-0 bg-[#1F140E]/40 backdrop-blur-xs animate-in fade-in"
            onClick={() => setShowProfileSheet(false)}
          />

          <div
            ref={drawerRef}
            tabIndex={-1}
            className="relative bg-paper-card rounded-t-2xl border-t border-[#1F140E]/[0.08] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-lg z-10 animate-in slide-in-from-bottom focus:outline-none transform-gpu"
          >
            <div className="w-10 h-1 bg-[#1F140E]/[0.14] rounded-full mx-auto mb-5" />

            <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#1F140E]/[0.08]">
              <div className="flex items-center gap-3 min-w-0">
                <div aria-hidden="true" className="w-10 h-10 rounded-full bg-brand-saffron text-white flex items-center justify-center font-medium text-sm shrink-0">
                  {user ? (user.name ? user.name.charAt(0).toUpperCase() : 'U') : <User size={18} strokeWidth={1.5} />}
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-paper-ink text-base leading-tight truncate">
                    {user ? user.name : 'Student account'}
                  </h3>
                  <p className="text-xs text-paper-muted mt-0.5 truncate">
                    {user ? user.email : 'Sign in to track deliveries'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileSheet(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-paper-muted hover:text-paper-ink rounded-lg hover:bg-paper-raised transition-colors duration-150 shrink-0"
                aria-label="Close drawer"
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2 mb-5">
              <button
                onClick={() => { setShowProfileSheet(false); navigate('/cooks'); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-paper-raised text-paper-ink transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.99] text-sm text-left"
              >
                <ChefHat size={18} strokeWidth={1.5} className="text-paper-secondary shrink-0" />
                <div>
                  <p className="font-medium text-paper-ink">Our home chefs</p>
                  <p className="text-xs text-paper-muted">Local cooks and hygiene ratings</p>
                </div>
              </button>

              {user && (
                <button
                  onClick={() => { setShowProfileSheet(false); navigate('/myorders'); }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-paper-raised text-paper-ink transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.99] text-sm text-left"
                >
                  <ShoppingBag size={18} strokeWidth={1.5} className="text-paper-secondary shrink-0" />
                  <div>
                    <p className="font-medium text-paper-ink">Order history</p>
                    <p className="text-xs text-paper-muted">Delivery status and 10m cancel window</p>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowProfileSheet(false);
                  window.dispatchEvent(new Event('gkz-open-install-prompt'));
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-brand-saffron/10 border border-brand-saffron/20 text-brand-saffron transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.99] text-sm text-left"
              >
                <div className="flex items-center gap-3">
                  <Download size={18} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
                  <div>
                    <p className="font-medium text-brand-saffron">Install mobile app</p>
                    <p className="text-xs text-paper-secondary">Fast 1-tap food ordering</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-medium text-brand-saffron bg-brand-saffron/15 px-2 py-0.5 rounded-md">
                  PWA
                </span>
              </button>

              {user && user.role === 'admin' && (
                <a
                  href="https://gharkazaiqa-admin.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-paper-raised border border-[#1F140E]/[0.08] text-paper-ink text-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3">
                    <ExternalLink size={16} strokeWidth={1.5} className="text-paper-secondary" />
                    <span className="font-medium">Admin portal</span>
                  </div>
                  <span className="font-mono text-xs text-paper-muted">5174</span>
                </a>
              )}
            </div>

            {user ? (
              <button
                onClick={() => {
                  logout();
                  setShowProfileSheet(false);
                  navigate('/');
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#DC2626]/20 text-[#DC2626] bg-[#DC2626]/5 hover:bg-[#DC2626]/10 font-medium text-sm transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
              >
                <LogOut size={16} strokeWidth={1.5} />
                Sign out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => { setShowProfileSheet(false); navigate('/login'); }}
                  className="w-full py-2.5 rounded-xl bg-brand-saffron text-white font-medium text-sm hover:bg-brand-saffronHover transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
                >
                  Sign in
                </button>
                <button
                  onClick={() => { setShowProfileSheet(false); navigate('/register'); }}
                  className="w-full py-2.5 rounded-xl border border-[#1F140E]/[0.14] text-paper-ink font-medium text-sm hover:bg-paper-raised transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
                >
                  Create account
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-paper-card/95 backdrop-blur-sm border-t border-[#1F140E]/[0.08] md:hidden transform-gpu"
      >
        <div className="relative grid grid-cols-5 h-16 items-center px-1">
          {activeIndex >= 0 && (
            <div aria-hidden="true" className="pointer-events-none absolute top-0 left-1 right-1 h-0.5 overflow-hidden">
              <div
                className="w-1/5 flex justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu"
                style={{ transform: `translate3d(${activeIndex * 100}%, 0, 0)` }}
              >
                <span className="w-6 h-0.5 bg-brand-saffron rounded-full" />
              </div>
            </div>
          )}
          {navItems.map((item, index) => {
            if (item.isProfile) {
              const active = showProfileSheet;
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  onClick={() => (!user ? navigate('/login') : setShowProfileSheet(!showProfileSheet))}
                  className={`flex flex-col items-center justify-center h-full py-1 relative transition-[color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.94] ${
                    active ? 'text-brand-saffron font-medium' : 'text-paper-muted hover:text-paper-ink'
                  }`}
                >
                  <Icon size={18} strokeWidth={1.5} />
                  <span className="text-[11px] mt-1 tracking-normal">{item.label}</span>
                </button>
              );
            }

            const active = !showProfileSheet && isCurrentActive(item);
            const Icon = item.icon;

            return (
              <NavLink
                key={index}
                to={item.to}
                onClick={handleNavClick}
                aria-label={item.badge ? `${item.label}, ${item.badge} items` : item.label}
                className={`flex flex-col items-center justify-center h-full py-1 relative transition-[color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.94] ${
                  active ? 'text-brand-saffron font-medium' : 'text-paper-muted hover:text-paper-ink'
                }`}
              >
                <div className="relative">
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                  {item.badge !== null && item.badge !== undefined && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-2.5 bg-brand-saffron text-white font-mono text-[10px] font-medium tabular-nums rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-1 tracking-normal">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
