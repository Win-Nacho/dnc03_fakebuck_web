import { UserIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

/** What the header needs to show the account; no other user fields. */
export interface AccountSummary {
  name: string;
  email: string;
  profileImageUrl: string | null;
}

/**
 * The user's picture, or the first letter of their name. With no account
 * (signed out, or still loading) a generic person icon.
 */
export function AccountAvatar({
  account,
  size = 'lg',
}: {
  account: AccountSummary | null;
  size?: 'default' | 'lg';
}) {
  return (
    <Avatar size={size}>
      {account?.profileImageUrl && (
        <AvatarImage src={account.profileImageUrl} alt="" />
      )}
      <AvatarFallback>
        {account ? (
          account.name.charAt(0).toUpperCase()
        ) : (
          <UserIcon className="size-5" />
        )}
      </AvatarFallback>
    </Avatar>
  );
}
