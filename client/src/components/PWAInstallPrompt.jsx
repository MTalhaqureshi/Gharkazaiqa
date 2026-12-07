import { useState, useEffect, useRef } from 'react';
import { Download, X, Smartphone, Zap, Clock, ShieldCheck, Share, PlusSquare } from 'lucide-react';
import BrandMark from './BrandMark';
import { useModalFocus } from '../hooks/useModalFocus';

const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const dialogRef = useRef(null);

  useModalFocus(isOpen, () => handleDismiss(), dialogRef);

  useEffect(() => {
    // 1. Check if already installed / standalone
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(standalone);

    if (standalone) return;

    // 2. Check iOS Safari environment
    const ua = window.navigator.userAgent || '';
    const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // 3. Check dismissal timestamp
    const dismissedAt = localStorage.getItem('gkz_pwa_prompt_dismissed');
    const isDismissedRecently =
      dismissedAt && Date.now() - Number(dismissedAt) < DISMISS_COOLDOWN_MS;

    // 4. Capture native beforeinstallprompt event (Android Chrome, Edge, modern Chromium)
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);

      // Auto-show prompt after 1.5s if not recently dismissed
      if (!isDismissedRecently) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 5. On iOS Safari (no beforeinstallprompt event), show prompt on mobile if not recently dismissed
    if (isIOSDevice && !isDismissedRecently) {
      const isMobileScreen = window.innerWidth <= 768;
      if (isMobileScreen) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 2200);
        return () => clearTimeout(timer);
      }
    }

    // 6. Support manual trigger from anywhere (e.g. Account drawer "Install App" button)
    const handleManualOpen = () => {
      setIsOpen(true);
    };
    window.addEventListener('gkz-open-install-prompt', handleManualOpen);

    // 7. Track successful installation
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsOpen(false);
      setIsStandalone(true);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('gkz-open-install-prompt', handleManualOpen);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsOpen(false);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      // Keep modal open to show step-by-step instructions
    } else {
      setIsOpen(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('gkz_pwa_prompt_dismissed', String(Date.now()));
    setIsOpen(false);
  };

  if (isStandalone || !isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-3 sm:p-4 bg-[#1F140E]/40 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-sm bg-paper-card border border-[#1F140E]/[0.10] rounded-2xl shadow-xl p-5 relative animate-in slide-in-from-bottom duration-300 focus:outline-none transform-gpu"
      >
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-3.5 right-3.5 text-paper-muted hover:text-paper-ink transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-paper-raised"
          aria-label="Close install prompt"
        >
          <X size={17} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-12 h-12 rounded-xl bg-brand-saffron/10 border border-brand-saffron/20 flex items-center justify-center shrink-0 shadow-xs">
            <BrandMark size={32} />
          </div>
          <div className="pr-6">
            <span className="inline-block text-[10px] font-mono uppercase tracking-wider font-medium text-brand-saffron bg-brand-saffron/10 px-2 py-0.5 rounded-full mb-1">
              Mobile App
            </span>
            <h3 id="pwa-install-title" className="text-base font-medium text-paper-ink leading-tight">
              Install Ghar Ka Zaiqa
            </h3>
            <p className="text-xs text-paper-secondary mt-0.5">
              Sukkur IBA University Hostels
            </p>
          </div>
        </div>

        <p className="text-xs text-paper-secondary mb-4 leading-relaxed">
          Install the official app for 1-tap food ordering, live hostel delivery tracking, and offline menu access.
        </p>

        <div className="space-y-2 mb-5 bg-paper-raised/60 rounded-xl p-3 border border-[#1F140E]/[0.06] text-xs">
          <div className="flex items-center gap-2.5 text-paper-ink">
            <Zap size={14} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
            <span>Fast 1-tap launch without browser URL bars</span>
          </div>
          <div className="flex items-center gap-2.5 text-paper-ink">
            <Clock size={14} strokeWidth={1.5} className="text-brand-basil shrink-0" />
            <span>Live delivery status & 10-minute cancel window</span>
          </div>
          <div className="flex items-center gap-2.5 text-paper-ink">
            <ShieldCheck size={14} strokeWidth={1.5} className="text-brand-basil shrink-0" />
            <span>Cash on delivery to all campus hostels</span>
          </div>
        </div>

        {isIOS && !deferredPrompt ? (
          <div className="mb-4 p-3 bg-brand-goldSoft/70 border border-brand-gold/30 rounded-xl text-xs space-y-2">
            <p className="font-medium text-brand-goldInk flex items-center gap-1.5">
              <Smartphone size={14} strokeWidth={1.5} />
              To install on your iPhone / iPad:
            </p>
            <ol className="list-decimal list-inside text-paper-ink space-y-1 pl-1">
              <li className="flex items-center gap-1.5">
                <span>1. Tap the Share button</span>
                <Share size={13} strokeWidth={1.5} className="text-brand-saffron inline" />
                <span>in Safari</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span>2. Scroll down & tap</span>
                <span className="font-medium">"Add to Home Screen"</span>
                <PlusSquare size={13} strokeWidth={1.5} className="text-brand-saffron inline" />
              </li>
            </ol>
          </div>
        ) : null}

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className="flex-1 py-2.5 px-3 rounded-xl border border-[#1F140E]/[0.12] text-paper-secondary hover:text-paper-ink hover:bg-paper-raised transition-[background-color,transform] duration-150 text-xs font-medium active:scale-[0.98]"
          >
            Maybe later
          </button>
          <button
            type="button"
            onClick={deferredPrompt ? handleInstallClick : handleDismiss}
            className="flex-1 py-2.5 px-3 rounded-xl bg-brand-saffron hover:bg-brand-saffronHover text-white transition-[background-color,transform] duration-150 text-xs font-medium flex items-center justify-center gap-1.5 shadow-xs active:scale-[0.98]"
          >
            <Download size={14} strokeWidth={1.5} />
            <span>{isIOS && !deferredPrompt ? 'Got it' : 'Install App'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
