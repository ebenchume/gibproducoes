import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query } from 'firebase/firestore';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { GalleryAndContact } from './components/GalleryAndContact';
import { GibLogo } from './components/GibLogo';
import { MarketSection } from './components/MarketSection';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallControls';
import { WeatherSeasonsSection } from './components/WeatherSeasonsSection';
import {
  DEFAULT_FARMER_ALERTS,
  DEFAULT_MARKET_PRICES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  HERO_IMAGE,
  XITSWA_PRODUCTS,
  XITSWA_STORY,
} from './data/defaults';
import { formatCurrencyValue, TRANSLATIONS } from './data/translations';
import { auth, db } from './lib/firebase';
import {
  Currency,
  FarmerAlert,
  Language,
  MarketPrice,
  Product,
  ProductCategory,
  SiteSettings,
} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('pt');
  const [currency, setCurrency] = useState<Currency>('MZN');
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>(DEFAULT_MARKET_PRICES);
  const [alerts, setAlerts] = useState<FarmerAlert[]>(DEFAULT_FARMER_ALERTS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const [productFilter, setProductFilter] = useState<'all' | ProductCategory>('all');
  const [heroBroken, setHeroBroken] = useState(false);
  const [brokenProductIds, setBrokenProductIds] = useState<Record<string, boolean>>({});

  const [prefilledForm, setPrefilledForm] = useState<{
    tab: 'order' | 'quote' | 'message';
    productCode?: string;
    market?: string;
    grade?: string;
  } | null>(null);

  const t = TRANSLATIONS[lang];

  const loadPublicData = useCallback(async () => {
    try {
      const [prodSnap, mktSnap, alertSnap, settingsSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(40))),
        getDocs(query(collection(db, 'market_prices'), limit(40))),
        getDocs(query(collection(db, 'farmer_alerts'), limit(30))),
        getDoc(doc(db, 'site_settings', 'main')),
      ]);

      if (!prodSnap.empty) {
        setProducts(
          prodSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
        );
      }
      if (!mktSnap.empty) {
        setMarketPrices(
          mktSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MarketPrice, 'id'>) }))
        );
      }
      if (!alertSnap.empty) {
        setAlerts(
          alertSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FarmerAlert, 'id'>) }))
        );
      }
      if (settingsSnap.exists()) {
        setSettings(settingsSnap.data() as SiteSettings);
      }
    } catch {
      // Keep domain defaults smoothly if Firestore is offline or not yet seeded
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        return;
      }
      if (nextUser.email === 'ebenchume@gmail.com') {
        setIsAdmin(true);
        return;
      }
      try {
        const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminDoc.exists());
      } catch {
        setIsAdmin(false);
      }
    });
    return unsub;
  }, []);

  const visibleProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (productFilter === 'all') return active;
    return active.filter((p) => p.category === productFilter);
  }, [products, productFilter]);

  function jumpToForm(payload: {
    tab: 'order' | 'quote' | 'message';
    productCode?: string;
    market?: string;
    grade?: string;
  }) {
    setPrefilledForm({ ...payload });
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  if (viewMode === 'admin') {
    return (
      <AdminDashboard
        user={user}
        isAdmin={isAdmin}
        currency={currency}
        onCurrencyChange={setCurrency}
        products={products}
        marketPrices={marketPrices}
        alerts={alerts}
        settings={settings}
        onRefreshPublicData={loadPublicData}
        onClose={() => setViewMode('public')}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAFAF7] text-stone-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            <GibLogo className="w-10 h-10" />
            <span>G&amp;BM</span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegação Principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <a
              href="#history"
              className="hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.history}
            </a>
            <a
              href="#products"
              className="hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.products}
            </a>
            <a
              href="#markets"
              className="hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.markets}
            </a>
            <a
              href="#weather"
              className="hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.weather}
            </a>
            <a
              href="#contact"
              className="hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.contact}
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('admin')}
              className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#114223] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.admin}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="md:hidden p-2 rounded-lg border border-stone-200 text-stone-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-6 py-4 flex flex-col gap-3 text-sm font-medium text-stone-700">
            <a href="#history" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.history}
            </a>
            <a href="#products" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.products}
            </a>
            <a href="#markets" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.markets}
            </a>
            <a href="#weather" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.weather}
            </a>
            <a href="#gallery" onClick={() => setMobileMenuOpen(false)}>
              Galeria
            </a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.contact}
            </a>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-8 pb-16 sm:pt-12 sm:pb-20">
          <div className="max-w-7xl mx-auto px-6">
            {/* Utility Bar inside Hero (Language & Currency controls) */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-200">
              <div className="text-xs font-medium text-stone-600">
                <span>{t.hero.locationTag}</span>
                <span aria-hidden="true" className="mx-2 text-stone-400">
                  ·
                </span>
                <span>
                  {t.hero.leadLabel}: <strong className="text-stone-900">{settings.projectLead}</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Selecionar idioma"
                  className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200"
                >
                  {(['pt', 'en', 'fr', 'tsw'] as Language[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLang(l)}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        lang === l
                          ? 'bg-stone-900 text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {l === 'tsw' ? 'XITSWUA' : l.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Selecionar moeda"
                  className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200"
                >
                  {(['MZN', 'USD', 'EUR', 'ZAR'] as Currency[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        currency === c
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2-Column Balanced Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-12">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <h1
                  className="font-display font-semibold text-stone-900 tracking-tight leading-[1.08] text-balance"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  {t.hero.title}
                </h1>
                <p className="mt-5 text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
                  {t.hero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => jumpToForm({ tab: 'quote' })}
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.hero.primaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#markets"
                    className="inline-flex items-center px-5 py-3.5 border border-stone-300 bg-white text-stone-800 text-sm font-medium rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.hero.secondaryCta}
                  </a>
                  <PWAInstallButton lang={lang} variant="hero" />
                </div>

                <div className="mt-8 pt-6 border-t border-stone-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-600">
                  <span>
                    WhatsApp:{' '}
                    <a
                      href={`https://wa.me/258${settings.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono font-semibold text-stone-900 hover:text-[#14532D]"
                    >
                      +258 {settings.whatsapp}
                    </a>
                  </span>
                  <span aria-hidden="true" className="text-stone-300">
                    /
                  </span>
                  <span>
                    Email:{' '}
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-mono font-medium text-stone-900 hover:text-[#14532D]"
                    >
                      {settings.email}
                    </a>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-900 aspect-[16/10] lg:aspect-auto lg:h-full min-h-[300px]">
                  {!heroBroken ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Colheita de castanha de caju em Funhalouro, Moçambique"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroBroken(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#14532D] to-stone-900 flex items-center justify-center p-8 text-white font-display text-2xl">
                      G&amp;BM · Funhalouro, Inhambane
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
                    <div className="text-xs text-amber-300 font-medium mb-1">
                      Safra de Inhambane · Funhalouro
                    </div>
                    <div className="text-sm font-medium">
                      Rastreabilidade do pomar à exportação com padrão KOR 48+
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-stone-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
              <div className="p-5">
                <div className="text-xs text-stone-500">{t.hero.kpi1Label}</div>
                <div className="font-display text-xl font-semibold text-stone-900 mt-1 tabular-nums">
                  {t.hero.kpi1Value}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-stone-500">{t.hero.kpi2Label}</div>
                <div className="font-display text-xl font-semibold text-[#14532D] mt-1 tabular-nums">
                  {t.hero.kpi2Value}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-stone-500">{t.hero.kpi3Label}</div>
                <div className="font-display text-xl font-semibold text-stone-900 mt-1 tabular-nums">
                  {t.hero.kpi3Value}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-stone-500">{t.hero.kpi4Label}</div>
                <div className="font-display text-xl font-semibold text-[#B45309] mt-1 tabular-nums">
                  {t.hero.kpi4Value}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* História Section */}
        <section id="history" className="py-20 border-t border-stone-200 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#14532D] tracking-wide mb-2">
                  G&amp;BM · {settings.location}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
                  {t.history.heading}
                </h2>
                <p className="mt-4 text-base text-stone-600 leading-relaxed">
                  {lang === 'en'
                    ? settings.storyEn
                    : lang === 'fr'
                    ? settings.storyFr
                    : lang === 'tsw'
                    ? XITSWA_STORY
                    : settings.storyPt}
                </p>

                <div className="mt-8 p-5 rounded-xl border border-stone-200 bg-[#FAFAF7] flex items-center gap-4">
                  <GibLogo className="w-16 h-16 shrink-0" />
                  <div>
                    <div className="text-xs text-stone-500">{t.hero.leadLabel}</div>
                    <div className="font-display text-lg font-semibold text-stone-900">
                      {settings.projectLead}
                    </div>
                    <div className="text-xs text-stone-600 mt-0.5">
                      Distrito de Funhalouro · +258 {settings.whatsapp}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-stone-200 border-y border-stone-200">
                {t.history.pillars.map((pillar) => (
                  <div key={pillar.num} className="py-6 flex flex-col sm:flex-row gap-4 sm:gap-8">
                    <div className="font-mono text-sm font-semibold text-[#B45309] shrink-0">
                      {pillar.num}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-stone-900 mb-2">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed">{pillar.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Produtos Section */}
        <section id="products" className="py-20 border-t border-stone-200 bg-[#FAFAF7]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#14532D] tracking-wide mb-2">
                  Qualidade Funhalouro · Compra & Venda
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
                  {t.products.heading}
                </h2>
                <p className="mt-3 text-base text-stone-600 leading-relaxed">
                  {t.products.subheading}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
                {(
                  [
                    ['all', t.products.all],
                    ['raw', t.products.raw],
                    ['kernel', t.products.kernel],
                    ['roasted', t.products.roasted],
                    ['byproduct', t.products.byproduct],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setProductFilter(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      productFilter === key
                        ? 'bg-[#14532D] text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProducts.map((prod) => {
                const name =
                  lang === 'en'
                    ? prod.nameEn
                    : lang === 'fr'
                    ? prod.nameFr
                    : lang === 'tsw'
                    ? XITSWA_PRODUCTS[prod.id]?.name ?? prod.namePt
                    : prod.namePt;
                const desc =
                  lang === 'en'
                    ? prod.descEn
                    : lang === 'fr'
                    ? prod.descFr
                    : lang === 'tsw'
                    ? XITSWA_PRODUCTS[prod.id]?.desc ?? prod.descPt
                    : prod.descPt;
                const isBroken = brokenProductIds[prod.id];

                return (
                  <article
                    key={prod.id}
                    className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full bg-stone-200 overflow-hidden">
                        {!isBroken ? (
                          <img
                            src={prod.imageUrl}
                            alt={name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenProductIds((prev) => ({ ...prev, [prod.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-emerald-900 to-stone-800 flex items-center justify-center p-6 text-white font-display">
                            {name}
                          </div>
                        )}
                      </div>

                      <div className="p-6">
                        <div className="text-xs text-stone-500 mb-1.5">
                          <span className="font-mono font-medium text-[#14532D]">{prod.code}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{prod.origin}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-stone-900 mb-2">
                          {name}
                        </h3>
                        <p className="text-sm text-stone-600 leading-relaxed mb-3">{desc}</p>
                        <div className="text-xs font-mono text-stone-500 pt-3 border-t border-stone-100">
                          {prod.gradeSpec}
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 border-t border-stone-200 bg-[#FAFAF7]/70 space-y-4">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <div className="text-stone-500">{t.products.buyLabel}</div>
                          <div className="font-mono tabular-nums font-semibold text-[#B45309] mt-0.5">
                            {formatCurrencyValue(prod.buyPriceMzn, currency, settings)}/{prod.unit}
                          </div>
                        </div>
                        <div>
                          <div className="text-stone-500">{t.products.sellLabel}</div>
                          <div className="font-mono tabular-nums font-semibold text-[#14532D] mt-0.5">
                            {formatCurrencyValue(prod.sellPriceMzn, currency, settings)}/{prod.unit}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-stone-500">{t.products.stockLabel}</div>
                          <div className="font-mono tabular-nums font-medium text-stone-900 mt-0.5">
                            {(prod.stockKg / 1000).toFixed(1)} MT
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            jumpToForm({ tab: 'order', productCode: prod.code })
                          }
                          className="py-2 px-3 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#114223] transition-colors whitespace-nowrap shrink-0"
                        >
                          {t.products.orderBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            jumpToForm({ tab: 'quote', grade: prod.code })
                          }
                          className="py-2 px-3 border border-stone-300 bg-white text-stone-800 text-xs font-medium rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
                        >
                          {t.products.quoteBtn}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Real-time Markets, Currency Converter, Charts & Corridors */}
        <MarketSection
          lang={lang}
          currency={currency}
          onCurrencyChange={setCurrency}
          marketPrices={marketPrices}
          products={products}
          settings={settings}
          onRequestMarketQuote={(market, grade) =>
            jumpToForm({ tab: 'quote', market, grade })
          }
        />

        {/* Meteorology, Cashew Seasons & Farmer Alerts */}
        <WeatherSeasonsSection lang={lang} alerts={alerts} />

        {/* Gallery & Order / Quote / Contact Form */}
        <GalleryAndContact
          lang={lang}
          currency={currency}
          products={products}
          settings={settings}
          prefilledForm={prefilledForm}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="bg-stone-900 text-stone-300 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-stone-800">
            <div className="flex items-center gap-3">
              <GibLogo className="w-14 h-14" variant="light" />
              <div>
                <div className="font-display text-lg font-bold text-white">G&amp;BM — Gil e Benedito Massingue</div>
                <div className="text-xs text-stone-400">{settings.location}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs text-stone-300">
              <a href="#history" className="hover:text-white">
                {t.nav.history}
              </a>
              <a href="#products" className="hover:text-white">
                {t.nav.products}
              </a>
              <a href="#markets" className="hover:text-white">
                {t.nav.markets}
              </a>
              <a href="#weather" className="hover:text-white">
                {t.nav.weather}
              </a>
              <a href="#gallery" className="hover:text-white">
                Galeria
              </a>
              <a href="#contact" className="hover:text-white">
                {t.nav.contact}
              </a>
              <button
                type="button"
                onClick={() => setViewMode('admin')}
                className="text-amber-300 hover:text-amber-200 font-medium"
              >
                {t.nav.admin}
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-400">
            <div className="space-y-1">
              <div>{t.footer.projectLead}</div>
              <div className="font-mono">{t.footer.directContact}</div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <PWAInstallButton lang={lang} variant="footer" />
              <div className="text-stone-300 font-medium">{settings.copyright}</div>
            </div>
          </div>
        </div>
      </footer>
      <OfflineIndicator lang={lang} />
    </div>
  );
}
