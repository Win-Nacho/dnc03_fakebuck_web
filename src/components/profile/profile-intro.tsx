import { ClockIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { User } from '@/types/user';

// Gregorian years: plain th-TH would print the Buddhist year (2569).
const joinedFormat = new Intl.DateTimeFormat('th-TH-u-ca-gregory', {
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});

/** The "แนะนำตัว" card: bio when there is one, and when the user joined. */
export function ProfileIntro({
  user,
}: {
  user: Pick<User, 'bio' | 'createdAt'>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">แนะนำตัว</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {user.bio && <p className="text-center">{user.bio}</p>}
        <p className="flex items-center gap-2 text-muted-foreground">
          <ClockIcon className="size-5 shrink-0" />
          เข้าร่วมเมื่อ {joinedFormat.format(new Date(user.createdAt))}
        </p>
      </CardContent>
    </Card>
  );
}
