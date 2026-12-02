import { TooltipProvider } from '@/components/ui/tooltip';
import { HeaderActions } from './header-actions';
import { HeaderLogo } from './header-logo';
import { HeaderNav } from './header-nav';
import { HeaderSearch } from './header-search';

/**
 * Top bar of signed-in pages, laid out like Facebook's: logo and search on
 * the left, section tabs in the middle, account actions on the right.
 * The side columns share the leftover width equally so the tabs stay
 * centered.
 */
export function SiteHeader() {
  return (
    <TooltipProvider>
      <header className="sticky top-0 z-50 flex h-14 items-center gap-2 bg-card px-4 shadow-sm">
        <div className="flex flex-1 items-center gap-2">
          <HeaderLogo />
          <HeaderSearch />
        </div>
        <HeaderNav />
        <div className="flex flex-1 items-center justify-end gap-2">
          <HeaderActions />
        </div>
      </header>
    </TooltipProvider>
  );
}
