import { useState, useEffect, useContext, useMemo } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { ShoppingCart, Search, Plus, Minus, ArrowRight, Tag, Eye, Gift } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MealDetailModal from '../components/MealDetailModal';
import SpecialOfferModal from '../components/SpecialOfferModal';
import { TiltCard3D, Reveal3D, useSlidingIndicator } from '../components/MotionPrimitives';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const CATEGORIES = [
  { id: 'all', label: 'All dishes' },
  { id: 'chicken', label: 'Chicken & meat' },
  { id: 'veg', label: 'Vegetarian & daal' },
  { id: 'rice', label: 'Rice & biryani' }
];

const Menu = () => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [meals, setMeals] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [selectedMealForDetail, setSelectedMealForDetail] = useState(null);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [activeOfferForModal, setActiveOfferForModal] = useState(null);

  const { cartItems, addToCart, updateQuantity, totalItems, totalPrice } = useContext(CartContext);
  const { containerRef: filterBarRef, setItemRef: setFilterRef, indicator: filterIndicator } = useSlidingIndicator(selectedCategory, [loading]);

  useEffect(() => {
    let isMounted = true;
    let timer;
    Promise.allSettled([
      axios.get(`${API}/api/meals`),
      axios.get(`${API}/api/offers`, { withCredentials: true })
    ]).then(([mealsRes, offersRes]) => {
      if (!isMounted) return;
      if (mealsRes.status === 'fulfilled' && Array.isArray(mealsRes.value.data)) {
        setMeals(mealsRes.value.data);
      }

      const rawOffers = (offersRes.status === 'fulfilled' && Array.isArray(offersRes.value.data))
        ? offersRes.value.data
        : [];
      const priorityRank = (o) => (o.targetType === 'user' ? 0 : o.targetType === 'hostel' ? 1 : 2);
      const sortedOffers = [...rawOffers].sort((a, b) => priorityRank(a) - priorityRank(b));

      setOffers(sortedOffers);
      setLoading(false);

      if (sortedOffers.length > 0) {
        const topOffer = sortedOffers[0];
        setActiveOfferForModal(topOffer);
        const dismissed = localStorage.getItem(`dismiss_offer_${topOffer.code}`);
        if (!dismissed) {
          timer = setTimeout(() => {
            if (isMounted) setIsOfferModalOpen(true);
          }, 700);
        }
      }
    });

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [user]);

  const handleAdd = (meal) => {
    addToCart(meal);
    showToast(`Added ${meal.title} to cart`, 'success', 3500, {
      label: 'View cart',
      onClick: () => navigate('/cart')
    });
  };

  const getItemQuantity = (mealId) => {
    const item = cartItems.find((i) => i.meal === mealId);
    return item ? item.quantity : 0;
  };

  const filteredMeals = useMemo(() => {
    return meals.filter((meal) => {
      const title = meal.title?.toLowerCase() || '';
      const desc = meal.description?.toLowerCase() || '';
      const q = searchQuery.toLowerCase().trim();

      const matchesSearch = !q || title.includes(q) || desc.includes(q);
      if (!matchesSearch) return false;

      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'chicken') {
        return title.includes('chicken') || title.includes('qeema') || title.includes('meat') || desc.includes('chicken');
      }
      if (selectedCategory === 'veg') {
        return title.includes('daal') || title.includes('sabzi') || title.includes('chana') || title.includes('paneer') || desc.includes('lentil');
      }
      if (selectedCategory === 'rice') {
        return title.includes('rice') || title.includes('biryani') || title.includes('pulao') || desc.includes('rice');
      }
      return true;
    });
  }, [meals, searchQuery, selectedCategory]);

  if (loading) {
    return (
      <div role="status" className="py-20 text-center max-w-md mx-auto">
        <div aria-hidden="true" className="w-8 h-8 border-2 border-brand-saffron border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-paper-secondary">Loading today's menu</p>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-10 animate-fade-up">
      {/* Header */}
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-mono text-brand-saffron mb-1">Cooked fresh every morning</p>
        <h1 className="text-[28px] sm:text-[36px] font-medium text-paper-ink leading-[1.15] tracking-tight mb-2">
          Today's daily menu
        </h1>
        <p className="text-sm sm:text-base text-paper-secondary">
          Single-portion home-cooked meals prepared by verified Sukkur home kitchens.
        </p>
      </div>

      {/* Active Offer Bar */}
      {offers.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setActiveOfferForModal(offers[0]);
            setIsOfferModalOpen(true);
          }}
          className="w-full text-left paper-card p-4 mb-6 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:border-brand-saffron/30 transition-colors duration-150"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div aria-hidden="true" className="w-9 h-9 rounded-lg bg-brand-goldSoft text-brand-goldInk flex items-center justify-center shrink-0">
              <Tag size={16} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-paper-muted">
                {offers.length > 1 ? `${offers.length} active offers` : 'Active offer'}
              </p>
              <p className="text-sm font-medium text-paper-ink">
                {offers[0].title} — code{' '}
                <span className="font-mono text-xs bg-brand-goldSoft border border-brand-gold/30 text-brand-goldInk px-2 py-0.5 rounded-md">
                  {offers[0].code}
                </span>
              </p>
            </div>
          </div>
          <span className="text-xs font-medium bg-brand-saffron text-white px-3.5 py-2 rounded-lg shrink-0">
            View offer
          </span>
        </button>
      )}

      {/* Search & Category Filter */}
      <div className="mb-8 space-y-3">
        <div className="relative max-w-xl">
          <label htmlFor="menu-search" className="sr-only">
            Search daily menu dishes
          </label>
          <Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-paper-muted" />
          <input
            id="menu-search"
            type="search"
            placeholder="Search dishes or ingredients"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 pl-10 pr-16 bg-paper-card rounded-xl border border-[#1F140E]/[0.14] focus:outline-none focus:border-brand-saffron text-sm text-paper-ink placeholder:text-paper-muted"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] px-2 text-xs text-paper-muted hover:text-paper-ink font-medium rounded-md"
            >
              Clear
            </button>
          )}
        </div>

        <div className="overflow-x-auto pb-1 no-scrollbar">
          <div
            ref={filterBarRef}
            role="group"
            aria-label="Filter dishes by category"
            className="relative inline-flex items-center gap-1.5 bg-paper-raised/70 border border-[#1F140E]/[0.08] p-1 rounded-xl text-[13px]"
          >
            <span
              aria-hidden="true"
              style={{
                width: `${filterIndicator.width}px`,
                transform: `translate3d(${filterIndicator.x}px, 0, 0)`,
                opacity: filterIndicator.ready ? 1 : 0,
              }}
              className="absolute left-0 top-1 bottom-1 rounded-lg bg-brand-saffron shadow-xs transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
            />
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                ref={setFilterRef(cat.id)}
                type="button"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative z-10 min-h-[36px] px-3.5 rounded-lg font-medium whitespace-nowrap transition-colors duration-200 ${
                  selectedCategory === cat.id
                    ? 'text-white'
                    : 'text-paper-secondary hover:text-paper-ink'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dishes Grid */}
      {filteredMeals.length === 0 ? (
        <div className="paper-card text-center py-14 max-w-md mx-auto p-8">
          <Search size={24} strokeWidth={1.5} className="mx-auto text-paper-muted mb-3" />
          <h3 className="text-base font-medium text-paper-ink mb-1">No dishes match your search</h3>
          <p className="text-xs text-paper-muted mb-5">Try another keyword or clear filters.</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
            className="bg-brand-saffron text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-brand-saffronHover transition-colors duration-150"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMeals.map((meal, idx) => {
            const qtyInCart = getItemQuantity(meal._id);

            return (
              <Reveal3D key={meal._id} delay={Math.min(idx, 5) * 55}>
                <TiltCard3D
                  maxTilt={3.5}
                  className="paper-card paper-grain overflow-hidden flex flex-col justify-between h-full transition-colors duration-150 hover:border-brand-saffron/25"
                >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedMealForDetail(meal)}
                    aria-label={`View details for ${meal.title}`}
                    className="relative h-48 w-full overflow-hidden bg-paper-raised block text-left"
                  >
                    <img
                      src={meal.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop'}
                      alt={meal.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04]"
                    />
                  </button>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h3 className="text-base font-medium text-paper-ink leading-snug">
                        <button
                          type="button"
                          onClick={() => setSelectedMealForDetail(meal)}
                          className="text-left hover:text-brand-saffron transition-colors duration-150"
                        >
                          {meal.title}
                        </button>
                      </h3>
                      <span className="font-mono text-sm font-medium text-brand-goldInk bg-brand-goldSoft px-2 py-0.5 rounded-md tabular-nums shrink-0">
                        Rs. {meal.price}
                      </span>
                    </div>

                    <p className="text-xs text-paper-muted mb-2.5">
                      By {meal.cook?.name || 'Local home chef'}
                    </p>

                    <p className="text-[13px] text-paper-secondary line-clamp-2 leading-relaxed">
                      {meal.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 tiffin-divider">
                  {qtyInCart > 0 ? (
                    <div className="flex items-center justify-between bg-paper-raised border border-[#1F140E]/[0.1] p-1.5 rounded-lg">
                      <span className="text-xs font-medium text-paper-secondary ml-2 font-mono tabular-nums">
                        In cart: {qtyInCart}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(meal._id, qtyInCart - 1)}
                          aria-label={`Decrease ${meal.title}`}
                          className="w-9 h-9 rounded-md bg-paper-card border border-[#1F140E]/[0.1] text-paper-ink flex items-center justify-center hover:bg-paper-bg transition-colors duration-150"
                        >
                          <Minus size={14} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                        <span className="font-mono font-medium text-sm text-paper-ink min-w-[20px] text-center tabular-nums">
                          {qtyInCart}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(meal._id, qtyInCart + 1)}
                          aria-label={`Increase ${meal.title}`}
                          className="w-9 h-9 rounded-md bg-brand-saffron text-white flex items-center justify-center hover:bg-brand-saffronHover transition-colors duration-150"
                        >
                          <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMealForDetail(meal)}
                        className="min-h-[40px] px-3 py-2 rounded-lg border border-[#1F140E]/[0.12] text-paper-secondary hover:text-paper-ink hover:bg-paper-raised text-xs font-medium transition-colors duration-150 inline-flex items-center gap-1.5 shrink-0"
                        title="View details"
                      >
                        <Eye size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdd(meal)}
                        className="flex-1 min-h-[40px] flex justify-center items-center gap-1.5 bg-brand-saffron text-white py-2 px-4 rounded-lg hover:bg-brand-saffronHover active:scale-98 transition-[background-color,transform] duration-150 font-medium text-xs shadow-xs"
                      >
                        <ShoppingCart size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>Add to cart</span>
                      </button>
                    </div>
                  )}
                </div>
              </TiltCard3D>
              </Reveal3D>
            );
          })}
        </div>
      )}

      {/* Mobile Floating Cart Bar & Floating Offer Trigger (portaled so CSS transforms never trap position:fixed) */}
      {totalItems > 0 && createPortal(
        <div className="fixed bottom-20 inset-x-3 z-30 md:hidden animate-in slide-in-from-bottom">
          <Link
            to="/cart"
            className="flex items-center justify-between bg-paper-ink text-white px-4 py-3 rounded-xl shadow-lg border border-[#FFFBF5]/[0.14]"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-medium bg-brand-saffron text-white px-2 py-1 rounded-md tabular-nums">
                {totalItems}
              </span>
              <div>
                <p className="text-[11px] text-white/70">Cart total</p>
                <p className="font-mono text-sm font-medium text-white tabular-nums">Rs. {totalPrice}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium">
              <span>View cart</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </div>
          </Link>
        </div>,
        document.body
      )}

      {offers.length > 0 && createPortal(
        <button
          type="button"
          onClick={() => {
            setActiveOfferForModal(offers[0]);
            setIsOfferModalOpen(true);
          }}
          aria-label={`View discount offer ${offers[0].code}`}
          className={`fixed left-4 z-30 min-h-[40px] bg-paper-card text-paper-ink border border-[#1F140E]/[0.14] hover:border-brand-saffron/40 hover:bg-paper-raised font-medium text-xs px-3 py-2 rounded-xl shadow-md transition-colors duration-150 inline-flex items-center gap-2 ${
            totalItems > 0 ? 'bottom-[156px] md:bottom-6' : 'bottom-20 md:bottom-6'
          }`}
          title="View available offers"
        >
          <Gift size={15} strokeWidth={1.5} aria-hidden="true" className="text-brand-saffron" />
          <span className="hidden sm:inline">
            {offers.length > 1 ? `${offers.length} offers` : 'Offer'}
          </span>
          <span className="font-mono text-[11px] bg-brand-goldSoft text-brand-goldInk px-1.5 py-0.5 rounded">
            {offers[0].code}
          </span>
        </button>,
        document.body
      )}

      <MealDetailModal
        isOpen={!!selectedMealForDetail}
        meal={selectedMealForDetail}
        onClose={() => setSelectedMealForDetail(null)}
      />

      <SpecialOfferModal
        isOpen={isOfferModalOpen}
        offer={activeOfferForModal || offers[0]}
        offers={offers}
        onClose={() => setIsOfferModalOpen(false)}
      />
    </div>
  );
};

export default Menu;
