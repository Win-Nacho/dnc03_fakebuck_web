import type { Metadata } from 'next';
import { ProfileHeader } from '@/components/profile/profile-header';
import { ProfileIntro } from '@/components/profile/profile-intro';
import type { User } from '@/types/user';

export const metadata: Metadata = {
  title: 'Profile | Fakebuck',
};

// UI only for now: placeholder data in the shape GET /auth/me returns.
// TODO: replace with the signed-in user from getCurrentUser().
const PLACEHOLDER_USER: User = {
  id: '00000000-0000-7000-8000-000000000000',
  email: 'user@example.com',
  displayName: 'Test User',
  bio: 'สวัสดีครับ นี่คือข้อความแนะนำตัว',
  profileImageUrl: null,
  coverImageUrl: null,
  createdAt: '2026-12-01T05:28:00.508Z',
  updatedAt: '2026-12-01T05:28:00.508Z',
};

export default function ProfilePage() {
  const user = PLACEHOLDER_USER;

  return (
    <>
      <ProfileHeader user={user} />
      <div className="mx-auto grid max-w-[1100px] gap-4 p-4 lg:grid-cols-5">
        {/* Left column on wide screens, as on Facebook; posts go right. */}
        <aside className="lg:col-span-2">
          <ProfileIntro user={user} />
        </aside>
      </div>
    </>
  );
}
