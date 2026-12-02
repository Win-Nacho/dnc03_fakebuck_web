'use client';

import {
  CircleHelpIcon,
  LogOutIcon,
  MessageSquareWarningIcon,
  MoonIcon,
  SettingsIcon,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { logoutAction } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { AccountAvatar, type AccountSummary } from './account-avatar';

// Placeholders, as on Facebook's account menu; none of them open anything yet.
const MENU_ITEMS: { label: string; icon: LucideIcon }[] = [
  { label: 'Settings & privacy', icon: SettingsIcon },
  { label: 'Help & support', icon: CircleHelpIcon },
  { label: 'Display & accessibility', icon: MoonIcon },
  { label: 'Give feedback', icon: MessageSquareWarningIcon },
];

/** Facebook's round grey icon badge in front of each menu item. */
function ItemIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
      <Icon className="size-5" />
    </span>
  );
}

export function AccountMenuDropdown({
  account,
}: {
  account: AccountSummary | null;
}) {
  const router = useRouter();
  // Covers the action and the navigation to /login.
  const [isPending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function logOut() {
    setFailed(false);
    startTransition(async () => {
      try {
        await logoutAction();
      } catch (error) {
        console.error('logoutAction call failed', error);
        setFailed(true);
        return;
      }
      router.push('/login');
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-10 rounded-full"
            aria-label="Account"
          />
        }
      >
        <AccountAvatar account={account} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-80 p-2">
        {account && (
          <>
            <DropdownMenuGroup>
              {/* Closes the menu and navigates, like any item. */}
              <DropdownMenuItem
                className="gap-3 p-2"
                render={<Link href="/profile" />}
              >
                <AccountAvatar account={account} size="default" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold">{account.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {account.email}
                  </span>
                </span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-2" />
          </>
        )}
        <DropdownMenuGroup>
          {MENU_ITEMS.map(({ label, icon }) => (
            <DropdownMenuItem key={label} className="gap-3 p-2 font-medium">
              <ItemIcon icon={icon} />
              {label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem
            className="gap-3 p-2 font-medium"
            // Stay open to show progress or the error.
            closeOnClick={false}
            disabled={isPending}
            onClick={logOut}
          >
            <ItemIcon icon={LogOutIcon} />
            {isPending ? (
              <>
                กำลังออกจากระบบ…
                <Spinner className="ml-auto" />
              </>
            ) : failed ? (
              'ออกจากระบบไม่สำเร็จ ลองอีกครั้ง'
            ) : (
              'ออกจากระบบ'
            )}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <p className="px-2 pt-2 text-xs text-muted-foreground">
          Privacy · Terms · Advertising · Cookies · Fakebuck © 2026
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
