import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChefHat, Bike, HeartHandshake, ArrowRight, ShieldCheck,
  Clock, ShoppingBag, Utensils, Tag, Copy, Check, Building2, User, Eye
} from 'lucide-react';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MealDetailModal from '../components/MealDetailModal';
import TiffinStage3D from '../components/TiffinStage3D';
import { TiltCard3D, Reveal3D } from '../components/MotionPrimitives';
import { BrandMark } from '../components/BrandMark';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const DEFAULT_HERO_MEAL = {
  title: 'Chicken Biryani',
  description: 'Fragrant basmati rice layered with spiced chicken, served fresh with raita and salad.',
  price: 300,
  imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=900&auto=format&fit=crop',
  cook: { name: 'Aunty Fatima' }
};

const Home = () => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [featuredMeals, setFeaturedMeals] = useState([]);
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [offers, setOffers] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');
  const [selectedMealForDetail, setSelectedMealForDetail] = useState(null);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    Promise.allSettled([
      axios.get(`${API}/api/meals`),
      axios.get(`${API}/api/offers`, { withCredentials: true })
    ]).then(([mealsRes, offersRes]) => {
      if (mealsRes.status === 'fulfilled' && Array.isArray(mealsRes.value.data)) {
        setFeaturedMeals(mealsRes.value.data.slice(0, 3));
      }
      if (offersRes.status === 'fulfilled' && Array.isArray(offersRes.value.data)) {
        setOffers(offersRes.value.data);
      }
      setLoadingMeals(false);
    });
  }, [user]);

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Code ${code} copied`, 'success');
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleQuickAdd = (meal) => {
    addToCart(meal);
    showToast(`Added ${meal.title} to cart`, 'success', 3500, {
      label: 'View cart',
      onClick: () => navigate('/cart')
    });
  };

  const spotlightMeal = featuredMeals[0] || DEFAULT_HERO_MEAL;

  return (
    <div className="py-8 sm:py-12 space-y-16 sm:space-y-20">
      {/* ── Asymmetric Split Editorial Hero ── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 sm:pt-6 animate-fade-up">
        {/* Left: Headline & Actions on Calm Paper */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-paper-card border border-[#1F140E]/[0.1] shadow-xs">
            <BrandMark variant="glyph" size={18} />
            <span className="font-mono text-[11px] text-paper-secondary tracking-tight">
              Sukkur IBA University &amp; hostel kitchens
            </span>
          </div>

          <h1 className="font-serif font-normal text-[42px] sm:text-[58px] lg:text-[66px] leading-[1.03] tracking-[-0.025em] text-paper-ink">
            Home-cooked meals, <em className="italic text-brand-saffron">delivered hot</em> to your hostel room
          </h1>

          <p className="text-[16px] sm:text-[18px] text-paper-secondary leading-[28px] max-w-[34rem]">
            Wholesome daily tiffins prepared by verified local Sukkur mothers and home cooks. Packed hot, sealed for hygiene, and paid in cash on arrival.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <Link
              to="/menu"
              className="inline-flex items-center justify-center gap-2 bg-brand-saffron hover:bg-brand-saffronHover text-white px-6 py-3 rounded-xl text-[15px] font-medium transition-[background-color,transform] duration-150 active:scale-98 shadow-sm"
            >
              <span>Explore today's menu</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              to="/cooks"
              className="inline-flex items-center justify-center gap-2 bg-paper-card hover:bg-paper-raised text-paper-ink border border-[#1F140E]/[0.14] px-5 py-3 rounded-xl text-[15px] font-medium transition-colors duration-150"
            >
              <ChefHat size={16} strokeWidth={1.5} aria-hidden="true" className="text-brand-saffron" />
              <span>Meet our home chefs</span>
            </Link>
          </div>

          <div className="pt-4 tiffin-divider flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-paper-muted">
            <span className="inline-flex items-center gap-1.5 text-brand-basilInk">
              <ShieldCheck size={16} strokeWidth={1.5} aria-hidden="true" className="text-brand-basil" />
              Verified home kitchens
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bike size={16} strokeWidth={1.5} aria-hidden="true" className="text-paper-secondary" />
              Hostel doorstep delivery
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-brand-saffronHover">
              <Clock size={15} strokeWidth={1.5} aria-hidden="true" className="text-brand-saffron" />
              10m cancel window
            </span>
          </div>
        </div>

        {/* Right: Single Product Moment — Interactive 3D Flippable Tiffin Slip */}
        <div className="lg:col-span-5">
          <TiffinStage3D
            meal={spotlightMeal}
            onQuickAdd={handleQuickAdd}
            onInspectMeal={setSelectedMealForDetail}
          />
        </div>
      </section>

      {/* ── Active Student Discounts ── */}
      {offers.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-medium text-paper-ink tracking-tight">
                Active student offers
              </h2>
              <p className="text-sm text-paper-muted mt-0.5">
                Redeemable at checkout when your cart meets the minimum order
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((off) => (
              <div
                key={off._id}
                className="paper-card p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-xs font-medium text-brand-goldInk bg-brand-goldSoft border border-brand-gold/30 px-2.5 py-1 rounded-md tabular-nums">
                      {off.discountType === 'percentage' ? `${off.discountValue}% off` : `Rs. ${off.discountValue} off`}
                    </span>
                    {off.targetType === 'hostel' && (
                      <span className="inline-flex items-center gap-1 text-xs text-paper-secondary bg-paper-raised px-2.5 py-1 rounded-md">
                        <Building2 size={13} strokeWidth={1.5} />
                        {off.targetHostel}
                      </span>
                    )}
                    {off.targetType === 'user' && (
                      <span className="inline-flex items-center gap-1 text-xs text-paper-secondary bg-paper-raised px-2.5 py-1 rounded-md">
                        <User size={13} strokeWidth={1.5} />
                        Personal offer
                      </span>
                    )}
                    {off.targetType === 'all' && off.minOrderAmount > 0 && (
                      <span className="font-mono text-xs text-paper-muted tabular-nums">
                        Min Rs. {off.minOrderAmount}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-medium text-paper-ink">{off.title}</h3>
                  {off.description && (
                    <p className="text-[13px] text-paper-secondary mt-1">{off.description}</p>
                  )}
                </div>

                <div className="flex items-center justify-between bg-paper-raised/70 border border-[#1F140E]/[0.08] rounded-xl px-3.5 py-2">
                  <div className="flex items-center gap-2">
                    <Tag size={14} strokeWidth={1.5} className="text-brand-saffron" />
                    <span className="font-mono text-sm font-medium text-paper-ink tracking-wide">
                      {off.code}
                    </span>
                  </div>

                  <button
                    onClick={() => handleCopy(off.code)}
                    className="inline-flex items-center gap-1.5 bg-paper-card hover:bg-paper-raised border border-[#1F140E]/[0.12] text-paper-ink px-3 py-1 rounded-lg text-xs font-medium transition-colors duration-150"
                  >
                    {copiedCode === off.code ? (
                      <>
                        <Check size={14} strokeWidth={1.5} className="text-brand-basil" />
                        <span className="text-brand-basilInk">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} strokeWidth={1.5} className="text-paper-secondary" />
                        <span>Copy code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Today's Dishes Preview ── */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-paper-ink tracking-tight">
              Today's dishes
            </h2>
            <p className="text-sm text-paper-muted mt-0.5">
              Single-portion home meals cooked fresh each morning
            </p>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-saffron hover:text-brand-saffronHover transition-colors duration-150"
          >
            <span>See full daily menu</span>
            <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </div>

        {loadingMeals ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-paper-card rounded-2xl h-80 border border-[#1F140E]/[0.08]" />
            ))}
          </div>
        ) : featuredMeals.length === 0 ? (
          <div className="paper-card text-center py-12">
            <Utensils size={28} strokeWidth={1.5} className="mx-auto text-paper-muted mb-2" />
            <p className="text-sm text-paper-secondary">Daily menu will be updated shortly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredMeals.map((meal, idx) => (
              <Reveal3D key={meal._id} delay={idx * 65}>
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
                        src={meal.imageUrl || DEFAULT_HERO_MEAL.imageUrl}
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

                  <div className="px-5 pb-5 pt-3 tiffin-divider flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMealForDetail(meal)}
                      className="min-h-[38px] px-3 py-2 rounded-lg border border-[#1F140E]/[0.12] text-paper-secondary hover:text-paper-ink hover:bg-paper-raised text-xs font-medium transition-colors duration-150 inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Eye size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>Details</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(meal)}
                      className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 bg-brand-saffron hover:bg-brand-saffronHover text-white py-2 px-4 rounded-lg text-xs font-medium transition-[background-color,transform] duration-150 active:scale-98 shadow-xs"
                    >
                      <ShoppingBag size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>Add to cart</span>
                    </button>
                  </div>
                </TiltCard3D>
              </Reveal3D>
            ))}
          </div>
        )}
      </section>

      {/* ── How It Works ── */}
      <section className="paper-card p-6 sm:p-8">
        <div className="max-w-xl mb-8">
          <h2 className="text-xl sm:text-2xl font-medium text-paper-ink tracking-tight">
            How Ghar Ka Zaiqa works
          </h2>
          <p className="text-sm text-paper-secondary mt-1">
            Fresh homemade food from a local kitchen to your hostel room in three steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 tiffin-divider pt-6">
          {[
            {
              step: '01',
              icon: ChefHat,
              title: 'Prepared by local home cooks',
              desc: 'Daily recipes cooked in small batches using clean water, fresh produce, and verified kitchen hygiene.'
            },
            {
              step: '02',
              icon: Bike,
              title: 'Delivered to your hostel room',
              desc: 'Riders bring sealed hot containers straight to your hostel block and room number without canteen queues.'
            },
            {
              step: '03',
              icon: HeartHandshake,
              title: 'Rated after every meal',
              desc: 'Students rate taste, hygiene, and delivery on delivered orders so kitchen standards stay visible.'
            }
          ].map((item) => (
            <div key={item.step} className="space-y-2.5">
              <div className="flex items-center gap-2 text-paper-muted">
                <span className="font-mono text-xs tabular-nums text-brand-saffron">{item.step}</span>
                <item.icon size={16} strokeWidth={1.5} className="text-brand-basil" />
              </div>
              <h3 className="text-base font-medium text-paper-ink">{item.title}</h3>
              <p className="text-[13px] text-paper-secondary leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Co-Founders ── */}
      <Reveal3D>
        <section className="paper-card paper-grain p-6 sm:p-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-xl sm:text-2xl font-medium text-paper-ink tracking-tight">
              Meet the co-founders
            </h2>
            <p className="text-sm text-paper-secondary mt-1 leading-relaxed">
              Started by Sukkur hostel students to connect local home chefs with students looking for clean daily meals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 tiffin-divider pt-6">
            {[
              {
                name: 'Talha Qureshi',
                role: 'Co-founder — Operations & hygiene',
                desc: 'Leads hostel delivery logistics and enforces daily kitchen hygiene standards.',
                initials: 'TQ'
              },
              {
                name: 'Nazakat Ali',
                role: 'Co-founder — Chef partnerships',
                desc: 'Partners with local home cooks to curate balanced daily menus for students.',
                initials: 'NA'
              },
              {
                name: 'Irfan Ali',
                role: 'Co-founder — Student experience',
                desc: 'Oversees student pricing, support, and ongoing meal quality reviews.',
                initials: 'IA'
              }
            ].map((founder) => (
              <TiltCard3D
                key={founder.name}
                maxTilt={3}
                shineOpacity={0.14}
                className="bg-paper-bg/85 border border-[#1F140E]/[0.08] rounded-xl p-5 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-saffron text-white flex items-center justify-center font-mono text-xs font-medium shrink-0">
                    {founder.initials}
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-paper-ink leading-tight">{founder.name}</h3>
                    <p className="text-xs text-brand-saffronHover mt-0.5">{founder.role}</p>
                  </div>
                </div>
                <p className="text-[13px] text-paper-secondary leading-relaxed">
                  {founder.desc}
                </p>
              </TiltCard3D>
            ))}
          </div>
        </section>
      </Reveal3D>

      {/* ── 10-Minute Cancel Policy Band ── */}
      <section className="paper-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-brand-goldSoft border border-brand-gold/30 flex items-center justify-center text-brand-goldInk shrink-0 mt-0.5">
            <Clock size={18} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-base font-medium text-paper-ink">10-minute free cancellation window</h3>
            <p className="text-[13px] text-paper-secondary mt-0.5 max-w-xl">
              Placed an order by mistake? Cancel directly from My orders within 10 minutes before kitchen prep finishes.
            </p>
          </div>
        </div>
        <Link
          to="/menu"
          className="whitespace-nowrap bg-brand-saffron hover:bg-brand-saffronHover text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors duration-150 shrink-0 shadow-xs"
        >
          Order today's meal
        </Link>
      </section>

      <MealDetailModal
        isOpen={!!selectedMealForDetail}
        meal={selectedMealForDetail}
        onClose={() => setSelectedMealForDetail(null)}
      />
    </div>
  );
};

export default Home;
