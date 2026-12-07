import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Menu from './pages/Menu';
import Cooks from './pages/Cooks';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import WhatsAppButton from './components/WhatsAppButton';
import PWAInstallPrompt from './components/PWAInstallPrompt';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const RedirectToAdminPortal = () => {
  useEffect(() => {
    window.location.href = 'https://gharkazaiqa-admin.vercel.app';
  }, []);
  return (
    <div className="text-center py-24 max-w-md mx-auto">
      <div className="paper-card p-8">
        <h2 className="text-xl font-medium text-paper-ink mb-2">Redirecting to admin portal…</h2>
        <p className="text-paper-secondary text-sm mb-6">
          The admin console runs on port 5174 to keep customer and staff sessions isolated.
        </p>
        <a
          href="https://gharkazaiqa-admin.vercel.app"
          className="inline-block bg-brand-saffron text-white px-5 py-2.5 rounded-xl font-medium hover:bg-brand-saffronHover transition-colors duration-150 text-sm"
        >
          Open admin portal (5174)
        </a>
      </div>
    </div>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page-enter">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cooks" element={<Cooks />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/myorders" element={<ProtectedRoute allowedRoles={['customer', 'admin']}><MyOrders /></ProtectedRoute>} />
        <Route path="/admin" element={<RedirectToAdminPortal />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[150] focus:bg-paper-ink focus:text-paper-card focus:px-4 focus:py-2 focus:rounded-lg focus:text-xs focus:font-medium"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-grow container mx-auto px-3 sm:px-4 pb-24 md:pb-10 focus:outline-none">
          <AnimatedRoutes />
        </main>
        <Footer />
        <WhatsAppButton />
        <BottomNav />
        <PWAInstallPrompt />
      </div>
    </Router>
  );
}
export default App;
