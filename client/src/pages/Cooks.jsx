import { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, ShieldCheck, ChefHat } from 'lucide-react';
import { TiltCard3D, Reveal3D } from '../components/MotionPrimitives';
import { KitchenStamp } from '../components/BrandMark';

const Cooks = () => {
  const [cooks, setCooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app'}/api/cooks`)
      .then((res) => {
        setCooks(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-sm font-medium text-paper-secondary">
        Loading home chefs
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-10 max-w-4xl mx-auto animate-fade-up">
      <div className="mb-10">
        <p className="text-xs text-paper-muted mb-1">
          Co-founded by Talha Qureshi, Nazakat Ali, and Irfan Ali
        </p>
        <h1 className="text-[28px] sm:text-[36px] font-medium text-paper-ink leading-[1.15] tracking-tight mb-2">
          Our home chefs
        </h1>
        <p className="text-sm sm:text-base text-paper-secondary max-w-2xl">
          Local Sukkur home cooks preparing small-batch daily dishes for university hostels.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cooks.map((cook, idx) => (
          <Reveal3D key={cook._id} delay={idx * 65}>
            <TiltCard3D maxTilt={3.5} className="paper-card paper-grain p-6 flex flex-col justify-between gap-5 h-full">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-paper-raised border border-brand-saffron/20 flex items-center justify-center text-brand-saffron shrink-0">
                      <ChefHat size={20} strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-paper-muted tracking-wide">
                        KITCHEN {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-lg font-medium text-paper-ink leading-snug">{cook.name}</h3>
                      <p className="text-xs text-brand-saffron mt-0.5">
                        {cook.specialty || cook.cookProfile?.specialty}
                      </p>
                    </div>
                  </div>
                  <KitchenStamp size={46} className="opacity-80 shrink-0" />
                </div>

                <p className="text-[13px] text-paper-secondary leading-relaxed">
                  {cook.bio || cook.cookProfile?.bio}
                </p>
              </div>

              <div className="tiffin-divider pt-4 flex items-center justify-between text-xs">
                <div className="inline-flex items-center gap-1.5 text-brand-goldInk bg-brand-goldSoft px-2.5 py-1 rounded-md font-mono tabular-nums">
                  <Star size={14} strokeWidth={1.5} aria-hidden="true" className="text-[#D97706] fill-[#F59E0B]" />
                  <span>Hygiene {cook.hygieneRating || cook.cookProfile?.hygieneRating || 5}/5</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-brand-basilInk">
                  <ShieldCheck size={15} strokeWidth={1.5} aria-hidden="true" className="text-brand-basil" />
                  <span>Verified home kitchen</span>
                </div>
              </div>
            </TiltCard3D>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
};

export default Cooks;
