import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Product } from '../types/studio.ts';
import { fetchPublicProducts, fetchSiteConfig, fetchSitePages } from './firebaseServices.ts';
import { DEFAULT_ALL_PAGES_CONTENT, type AllPagesContent } from './pageContentDefaults.ts';
import { DEFAULT_REMOTE_SITE_CONFIG, type RemoteSiteConfig } from './siteDefaults.ts';

interface SiteContentContextValue {
  siteConfig: RemoteSiteConfig;
  sitePages: AllPagesContent;
  configLoaded: boolean;
  configExistsInDb: boolean;
  pagesExistsInDb: boolean;
  products: Product[];
  productsLoading: boolean;
  productsFromDb: boolean;
  refreshSiteContent: () => Promise<void>;
  setLocalSiteConfig: (next: RemoteSiteConfig) => void;
  setLocalSitePages: (next: AllPagesContent) => void;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  siteConfig: DEFAULT_REMOTE_SITE_CONFIG,
  sitePages: DEFAULT_ALL_PAGES_CONTENT,
  configLoaded: false,
  configExistsInDb: false,
  pagesExistsInDb: false,
  products: [],
  productsLoading: true,
  productsFromDb: false,
  refreshSiteContent: async () => {},
  setLocalSiteConfig: () => {},
  setLocalSitePages: () => {},
});

/**
 * Loads global site images, team portraits, 3D tunnel tiles, editable studio copy,
 * section-by-section page content, and live published products from Firestore
 * (falling back gracefully to `/api/products` and defaults).
 */
export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [siteConfig, setSiteConfig] = useState<RemoteSiteConfig>(DEFAULT_REMOTE_SITE_CONFIG);
  const [sitePages, setSitePages] = useState<AllPagesContent>(DEFAULT_ALL_PAGES_CONTENT);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [configExistsInDb, setConfigExistsInDb] = useState(false);
  const [pagesExistsInDb, setPagesExistsInDb] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsFromDb, setProductsFromDb] = useState(false);

  const loadAll = useCallback(async () => {
    setProductsLoading(true);
    try {
      const [configResult, pagesResult, remoteProducts] = await Promise.allSettled([
        fetchSiteConfig(),
        fetchSitePages(),
        fetchPublicProducts(),
      ]);

      if (configResult.status === 'fulfilled') {
        setSiteConfig(configResult.value.config);
        setConfigExistsInDb(configResult.value.exists);
      }
      if (pagesResult.status === 'fulfilled') {
        setSitePages(pagesResult.value.pages);
        setPagesExistsInDb(pagesResult.value.exists);
      }
      setConfigLoaded(true);

      if (remoteProducts.status === 'fulfilled' && remoteProducts.value.length > 0) {
        setProducts(remoteProducts.value);
        setProductsFromDb(true);
        setProductsLoading(false);
        return;
      }

      // If Firestore has no published products yet, keep existing API catalogue visible
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = (await res.json()) as { products?: Product[] };
        setProducts(Array.isArray(data.products) ? data.products : []);
      } else {
        setProducts([]);
      }
      setProductsFromDb(false);
    } catch {
      setConfigLoaded(true);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const setLocalSiteConfig = useCallback((next: RemoteSiteConfig) => {
    setSiteConfig(next);
    setConfigExistsInDb(true);
  }, []);

  const setLocalSitePages = useCallback((next: AllPagesContent) => {
    setSitePages(next);
    setPagesExistsInDb(true);
  }, []);

  const value = useMemo<SiteContentContextValue>(
    () => ({
      siteConfig,
      sitePages,
      configLoaded,
      configExistsInDb,
      pagesExistsInDb,
      products,
      productsLoading,
      productsFromDb,
      refreshSiteContent: loadAll,
      setLocalSiteConfig,
      setLocalSitePages,
    }),
    [
      siteConfig,
      sitePages,
      configLoaded,
      configExistsInDb,
      pagesExistsInDb,
      products,
      productsLoading,
      productsFromDb,
      loadAll,
      setLocalSiteConfig,
      setLocalSitePages,
    ],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
