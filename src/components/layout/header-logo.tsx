import Link from 'next/link';

/** Round "fb" mark linking home; the full wordmark is `BrandLogo`. */
export function HeaderLogo() {
  return (
    <Link
      href="/"
      aria-label="Fakebuck home"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold tracking-tighter text-primary-foreground"
    >
      fb
    </Link>
  );
}
