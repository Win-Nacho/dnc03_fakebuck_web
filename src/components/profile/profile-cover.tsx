/**
 * The wide banner at the top of a profile. Without a cover image, a grey
 * gradient as on Facebook.
 */
export function ProfileCover({ imageUrl }: { imageUrl: string | null }) {
  return (
    <div className="relative h-48 overflow-hidden rounded-b-lg bg-linear-to-b from-muted to-border sm:h-72 lg:h-100">
      {imageUrl && (
        // A user-supplied URL from any host; next/image would need each
        // host allowed in next.config first.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}
