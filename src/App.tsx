/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { AuthProvider } from './lib/AuthContext.tsx';
import { RouterProvider, Link, useRouter } from './lib/router.tsx';
import { SiteContentProvider } from './lib/SiteContentContext.tsx';
import { ThemeProvider } from './lib/theme.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { ProductsPage } from './pages/ProductsPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { WorkPage } from './pages/WorkPage.tsx';

function AppRoutes() {
  const { pathname } = useRouter();
  const normalized = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  if (normalized === '/') return <HomePage />;
  if (normalized === '/admin') return <AdminPage />;
  if (normalized === '/products') return <ProductsPage />;
  if (normalized.startsWith('/products/')) {
    const slug = normalized.slice('/products/'.length);
    if (slug && !slug.includes('/')) {
      return <ProductDetailPage slug={slug} />;
    }
  }
  if (normalized === '/work') return <WorkPage />;
  if (normalized === '/services') return <ServicesPage />;
  if (normalized === '/about') return <AboutPage />;
  if (normalized === '/contact') return <ContactPage />;
  if (normalized === '/privacy') return <PrivacyPage />;

  return (
    <section className="container-studio py-24 text-center">
      <p className="eyebrow-label">Page not found</p>
      <h1 className="mt-3 page-heading">We couldn&apos;t find that page</h1>
      <p className="mx-auto mt-4 max-w-md text-text-secondary">
        The link may be outdated or moved. Explore Curve Studio from our homepage.
      </p>
      <div className="mt-8">
        <Link to="/" className="btn-primary">
          Return home
        </Link>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SiteContentProvider>
          <RouterProvider>
            <div className="flex min-h-screen flex-col bg-bg-primary text-text-primary">
              <Navbar />
              <main className="flex-1">
                <AppRoutes />
              </main>
              <Footer />
            </div>
          </RouterProvider>
        </SiteContentProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
