'use client';

import {
  Gamepad2Icon,
  HouseIcon,
  StoreIcon,
  TvMinimalPlayIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

// Only Home exists so far; the others are placeholders and 404 for now.
const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home', icon: HouseIcon },
  { href: '/watch', label: 'Video', icon: TvMinimalPlayIcon },
  { href: '/marketplace', label: 'Marketplace', icon: StoreIcon },
  { href: '/groups', label: 'Groups', icon: UsersIcon },
  { href: '/gaming', label: 'Gaming', icon: Gamepad2Icon },
];

function isActive(pathname: string, href: string) {
  return href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);
}

/** The section tabs in the middle of the header; hidden on narrow screens. */
export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="hidden h-full md:flex">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Tooltip key={href}>
            <TooltipTrigger
              render={
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                />
              }
              className={cn(
                // The 3px bottom border marks the current tab; the inner
                // span carries the hover background, as on Facebook.
                'group flex h-full w-28 items-center justify-center border-b-[3px] border-transparent pt-[3px] text-muted-foreground lg:w-32',
                active && 'border-primary text-primary',
              )}
            >
              <span
                className={cn(
                  'flex h-12 w-full items-center justify-center rounded-lg',
                  !active && 'group-hover:bg-accent',
                )}
              >
                <Icon className="size-6" strokeWidth={active ? 2.5 : 2} />
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom">{label}</TooltipContent>
          </Tooltip>
        );
      })}
    </nav>
  );
}
