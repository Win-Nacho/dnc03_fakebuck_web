import { getCurrentUser } from '@/lib/current-user';
import type { AccountSummary } from './account-avatar';
import { AccountMenuDropdown } from './account-menu-dropdown';

/**
 * Loads the signed-in user on the server and hands the dropdown only the
 * fields it shows. Reads cookies: render it inside `<Suspense>`.
 */
export async function AccountMenu() {
  const user = await getCurrentUser();
  const account: AccountSummary | null = user && {
    name: user.displayName ?? user.email,
    email: user.email,
    profileImageUrl: user.profileImageUrl,
  };
  return <AccountMenuDropdown account={account} />;
}
