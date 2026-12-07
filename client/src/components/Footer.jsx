import { MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandMark, { KitchenStamp } from './BrandMark';

const Footer = () => (
  <footer className="bg-paper-raised/75 text-paper-ink pt-12 pb-8 mt-16 border-t border-[#1F140E]/[0.08] mb-16 md:mb-0">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div>
          <div className="flex items-center gap-3 text-[17px] font-semibold text-paper-ink mb-3">
            <BrandMark size={30} />
            <span>Ghar Ka Zaiqa</span>
          </div>
          <p className="text-paper-secondary text-sm leading-relaxed max-w-sm mb-3">
            Daily home-cooked meals prepared by local Sukkur home cooks and delivered straight to student hostel rooms.
          </p>
          <p className="text-xs text-paper-muted mb-4">
            Co-founded by Talha Qureshi, Nazakat Ali, and Irfan Ali
          </p>
          <KitchenStamp size={64} className="opacity-85" />
        </div>

        <div className="space-y-2">
          <h4 className="font-medium text-sm text-paper-ink mb-3">Explore</h4>
          <div className="flex flex-col space-y-2 text-sm text-paper-secondary">
            <Link to="/" className="hover:text-brand-saffron transition-colors duration-150">Home</Link>
            <Link to="/menu" className="hover:text-brand-saffron transition-colors duration-150">Today's daily menu</Link>
            <Link to="/cooks" className="hover:text-brand-saffron transition-colors duration-150">Our home chefs</Link>
            <Link to="/cart" className="hover:text-brand-saffron transition-colors duration-150">Meal cart</Link>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-medium text-sm text-paper-ink mb-3">Service area</h4>
          <p className="text-sm text-paper-secondary flex items-center gap-2">
            <MapPin size={16} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
            <span>Sukkur IBA University and nearby hostels</span>
          </p>
          <p className="text-sm text-paper-secondary flex items-center gap-2 font-mono tabular-nums">
            <Phone size={16} strokeWidth={1.5} className="text-paper-muted shrink-0" />
            <span>+92 300 1234567</span>
          </p>
          <p className="text-xs text-brand-basilInk flex items-center gap-2 pt-1">
            <ShieldCheck size={16} strokeWidth={1.5} className="text-brand-basil shrink-0" />
            <span>Verified home kitchens</span>
          </p>
        </div>
      </div>

      <div className="border-t border-[#1F140E]/[0.08] pt-6 text-xs text-paper-muted flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>&copy; {new Date().getFullYear()} Ghar Ka Zaiqa — Talha Qureshi, Nazakat Ali, and Irfan Ali</p>
        <p>Prepared fresh for Sukkur hostels</p>
      </div>
    </div>
  </footer>
);

export default Footer;
