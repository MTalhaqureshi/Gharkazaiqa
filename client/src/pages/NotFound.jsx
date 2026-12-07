import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center animate-page-enter">
    <div className="w-14 h-14 rounded-xl bg-paper-raised border border-brand-saffron/20 flex items-center justify-center text-brand-saffron mb-5">
      <UtensilsCrossed size={24} strokeWidth={1.5} />
    </div>
    <p className="font-mono text-xs text-paper-muted tabular-nums mb-1.5">404</p>
    <h1 className="font-serif text-3xl sm:text-4xl font-normal text-paper-ink tracking-tight mb-2">
      Page not found
    </h1>
    <p className="text-sm text-paper-secondary max-w-sm mb-6 leading-relaxed">
      The link you followed may be outdated or moved. Today’s menu and orders are still available from home.
    </p>
    <Link
      to="/"
      className="bg-brand-saffron hover:bg-brand-saffronHover text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors duration-150"
    >
      Back to home
    </Link>
  </div>
);

export default NotFound;
