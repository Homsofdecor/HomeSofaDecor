import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, X, Share } from 'lucide-react';

const DISMISS_KEY = 'homsofa_install_dismissed_at';
const DISMISS_DAYS = 14;

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const isDismissed = () => {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at)) return false;
    return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

const isStandalone = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    // iOS Safari
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
};

const isIOS = () =>
  typeof navigator !== 'undefined' &&
  /iPad|iPhone|iPod/.test(navigator.userAgent) &&
  !(window as unknown as { MSStream?: unknown }).MSStream;

const InstallPrompt = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIos, setShowIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isStandalone() || isDismissed()) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      // Delay to avoid competing with hero LCP.
      setTimeout(() => setVisible(true), 3500);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    // iOS fallback - no beforeinstallprompt event.
    if (isIOS()) {
      const t = setTimeout(() => {
        setShowIos(true);
        setVisible(true);
      }, 4000);
      return () => {
        window.removeEventListener('beforeinstallprompt', onBeforeInstall);
        clearTimeout(t);
      };
    }

    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  const install = async () => {
    if (!deferred) return;
    try {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === 'accepted' || outcome === 'dismissed') {
        dismiss();
      }
    } catch {
      dismiss();
    }
    setDeferred(null);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Install HomSofaDecor app"
      className="fixed inset-x-3 bottom-3 z-[80] sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm rounded-2xl border border-border bg-background/95 backdrop-blur shadow-2xl p-4 flex gap-3 items-start animate-in slide-in-from-bottom-4"
    >
      <img
        src="/icons/icon-192.webp"
        alt=""
        width={44}
        height={44}
        className="rounded-xl shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="font-heading font-semibold text-sm text-foreground">
          Install HomSofaDecor
        </p>
        {showIos && !deferred ? (
          <p className="text-xs text-muted-foreground mt-1 leading-snug">
            Tap <Share className="inline w-3.5 h-3.5 mx-0.5" aria-label="Share" /> then{' '}
            <span className="font-medium">Add to Home Screen</span> to install.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground mt-1 leading-snug">
            Add our shop to your home screen for one-tap access to sofas &amp; offers.
          </p>
        )}
        {!showIos && deferred && (
          <div className="flex gap-2 mt-3">
            <Button size="sm" onClick={install} className="h-8 gap-1.5">
              <Download className="w-3.5 h-3.5" />
              Install
            </Button>
            <Button size="sm" variant="ghost" onClick={dismiss} className="h-8">
              Not now
            </Button>
          </div>
        )}
      </div>
      <button
        onClick={dismiss}
        aria-label="Dismiss install prompt"
        className="text-muted-foreground hover:text-foreground p-1 -m-1 shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default InstallPrompt;