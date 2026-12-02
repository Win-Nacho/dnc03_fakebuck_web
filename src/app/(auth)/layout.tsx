import { BrandLogo } from "@/components/brand/brand-logo";

/** Shared shell for the sign-up and sign-in pages: logo above a centered card. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      <BrandLogo />
      {children}
    </main>
  );
}
