import {
  BellIcon,
  LayoutGridIcon,
  MessageCircleIcon,
  type LucideIcon,
} from 'lucide-react';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { AccountAvatar } from './account-avatar';
import { AccountMenu } from './account-menu';

const ACTIONS: { label: string; icon: LucideIcon }[] = [
  { label: 'Menu', icon: LayoutGridIcon },
  { label: 'Messenger', icon: MessageCircleIcon },
  { label: 'Notifications', icon: BellIcon },
];

/**
 * Round buttons on the right of the header. Menu, Messenger and
 * Notifications are UI only for now; the account button opens the account
 * menu (with log out).
 */
export function HeaderActions() {
  return (
    <>
      {ACTIONS.map(({ label, icon: Icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger
            render={
              <Button
                variant="secondary"
                size="icon-lg"
                className="size-10 rounded-full"
                aria-label={label}
              />
            }
          >
            {/* Facebook-size icons: larger than the Button default. */}
            <Icon className="size-5" />
          </TooltipTrigger>
          <TooltipContent side="bottom">{label}</TooltipContent>
        </Tooltip>
      ))}
      {/* The account menu loads the user from the API; until then, a
          generic avatar in the same spot so the header doesn't shift. */}
      <Suspense
        fallback={
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-10 rounded-full"
            aria-label="Account"
            disabled
          >
            <AccountAvatar account={null} />
          </Button>
        }
      >
        <AccountMenu />
      </Suspense>
    </>
  );
}
