import { SiteHeader } from '@/components/layout/site-header';

/** Shell for signed-in pages: the top header above the page. */
export default function MainLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
    </>
  );
}
