import { UserIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type { User } from '@/types/user';
import { ProfileCover } from './profile-cover';

/** Cover, the large picture overlapping it, and the name. */
export function ProfileHeader({
  user,
}: {
  user: Pick<
    User,
    'displayName' | 'email' | 'profileImageUrl' | 'coverImageUrl'
  >;
}) {
  const name = user.displayName ?? user.email;

  return (
    <section className="bg-card shadow-sm">
      <div className="mx-auto max-w-[1100px] px-4">
        <ProfileCover imageUrl={user.coverImageUrl} />
        {/* Picture pulled up over the cover; name beside it on wide
            screens, under it (centered) on narrow ones. */}
        <div className="flex flex-col items-center gap-4 pb-4 md:flex-row md:items-end md:px-8">
          <Avatar className="-mt-21 size-42 ring-4 ring-card">
            {user.profileImageUrl && (
              <AvatarImage src={user.profileImageUrl} alt="" />
            )}
            <AvatarFallback className="text-6xl">
              {name ? name.charAt(0).toUpperCase() : <UserIcon />}
            </AvatarFallback>
          </Avatar>
          <h1 className="pb-2 text-center text-[32px] leading-tight font-bold md:text-left">
            {name}
          </h1>
        </div>
        <Separator />
      </div>
    </section>
  );
}
