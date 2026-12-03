import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from '@/lib/router-compat';

interface ThankYouDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name?: string;
  title?: string;
  message?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

const ThankYouDialog = ({
  open,
  onOpenChange,
  name,
  title,
  message = "We've received your message and will get back to you shortly.",
  ctaHref = '/products',
  ctaLabel = 'Browse Sofas',
}: ThankYouDialogProps) => {
  const heading = title ?? (name ? `Thank you, ${name}!` : 'Thank you!');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-none">
        <div className="relative rounded-3xl bg-gradient-to-br from-background via-background to-secondary/5 border border-border shadow-2xl overflow-hidden">
          {/* Decorative gradient ring */}
          <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
          <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-secondary/10 blur-3xl" />

          {/* Confetti dots */}
          <Sparkles className="absolute top-6 left-6 h-4 w-4 text-primary animate-pulse" />
          <Sparkles className="absolute top-12 right-10 h-3 w-3 text-secondary animate-pulse" style={{ animationDelay: '0.4s' }} />
          <Sparkles className="absolute bottom-24 right-6 h-3 w-3 text-primary animate-pulse" style={{ animationDelay: '0.8s' }} />

          <div className="relative px-8 pt-10 pb-8 text-center">
            {/* Animated check */}
            <div className="mx-auto mb-6 relative w-20 h-20">
              <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping" style={{ animationDuration: '1.8s' }} />
              <span className="absolute inset-2 rounded-full bg-primary/10" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/30 animate-in zoom-in-50 duration-500">
                <Check className="h-10 w-10 text-primary-foreground" strokeWidth={3} />
              </div>
            </div>

            <p className="text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">Message Delivered</p>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">
              {heading}
            </h2>
            <p className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-sm mx-auto mb-7">
              {message}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to={ctaHref}
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-primary to-primary/85 text-primary-foreground text-sm font-medium shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-border bg-background/60 text-foreground text-sm font-medium hover:bg-muted transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ThankYouDialog;