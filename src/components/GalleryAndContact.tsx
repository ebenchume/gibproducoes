import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UserCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { GALLERY_ITEMS } from '../data/defaults';
import { TRANSLATIONS } from '../data/translations';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Currency, Language, Product, SiteSettings } from '../types';

interface GalleryAndContactProps {
  lang: Language;
  currency: Currency;
  products: Product[];
  settings: SiteSettings;
  prefilledForm?: {
    tab: 'order' | 'quote' | 'message';
    productCode?: string;
    market?: string;
    grade?: string;
  } | null;
}

export function GalleryAndContact({
  lang,
  currency,
  products,
  settings,
  prefilledForm,
}: GalleryAndContactProps) {
  const tg = TRANSLATIONS[lang].gallery;
  const tc = TRANSLATIONS[lang].contact;

  const [galleryFilter, setGalleryFilter] = useState<'all' | 'production' | 'trading' | 'processing'>('all');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [activeTab, setActiveTab] = useState<'order' | 'quote' | 'message'>('order');
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Order state
  const [orderType, setOrderType] = useState<'buy_from_gib' | 'sell_to_gib'>('buy_from_gib');
  const [customerName, setCustomerName] = useState('');
  const [customerCompany, setCustomerCompany] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [destinationMarket, setDestinationMarket] = useState('Maputo (Nacional)');
  const [productCode, setProductCode] = useState(products[0]?.code || 'RCN-FNH-48');
  const [orderQty, setOrderQty] = useState(1000);
  const [orderNotes, setOrderNotes] = useState('');

  // Quote state
  const [quoteName, setQuoteName] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteMarket, setQuoteMarket] = useState('Vietname (Ho Chi Minh CIF)');
  const [quoteGrade, setQuoteGrade] = useState('RCN KOR 48+');
  const [quoteQty, setQuoteQty] = useState(18000);
  const [quoteIncoterm, setQuoteIncoterm] = useState<
    'EXW Funhalouro' | 'EXW Massinga' | 'FOB Maputo' | 'FOB Nacala' | 'CIF' | 'Local'
  >('FOB Maputo');
  const [quoteNotes, setQuoteNotes] = useState('');

  // Message state
  const [msgName, setMsgName] = useState('');
  const [msgEmail, setMsgEmail] = useState('');
  const [msgPhone, setMsgPhone] = useState('');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  useEffect(() => {
    if (!prefilledForm) return;
    setActiveTab(prefilledForm.tab);
    if (prefilledForm.productCode) setProductCode(prefilledForm.productCode);
    if (prefilledForm.market) {
      setQuoteMarket(prefilledForm.market);
      setDestinationMarket(prefilledForm.market);
    }
    if (prefilledForm.grade) setQuoteGrade(prefilledForm.grade);
    setSubmittedInfo(null);
  }, [prefilledForm]);

  const filteredGallery =
    galleryFilter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  const lightboxItem = GALLERY_ITEMS.find((item) => item.id === lightboxId) || null;

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (customerName.trim().length < 2 || customerPhone.trim().length < 6 || !customerEmail.includes('@')) {
      setFormError('Verifique nome, telefone/WhatsApp e email válidos.');
      return;
    }

    const selectedProd = products.find((p) => p.code === productCode) || products[0];
    const unitPriceMzn =
      orderType === 'sell_to_gib' ? selectedProd?.buyPriceMzn || 54 : selectedProd?.sellPriceMzn || 76;
    const qty = Math.max(1, Math.min(10000000, Number(orderQty) || 1));
    const orderNum = `GBM-${Math.floor(100000 + Math.random() * 899999)}`;
    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : 'public_guest';

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'orders'), {
        orderNumber: orderNum,
        ownerId: uid,
        orderType,
        customerName: customerName.trim().slice(0, 120),
        customerCompany: customerCompany.trim().slice(0, 120),
        customerPhone: customerPhone.trim().slice(0, 40),
        customerEmail: customerEmail.trim().slice(0, 120),
        destinationMarket: destinationMarket.trim().slice(0, 100),
        productCode: (selectedProd?.code || 'RCN-FNH-48').slice(0, 24),
        productName: (selectedProd?.namePt || 'Castanha de Caju').slice(0, 120),
        quantityKg: qty,
        unitPriceMzn,
        totalMzn: Number((qty * unitPriceMzn).toFixed(2)),
        currency,
        status: 'pending',
        notes: orderNotes.trim().slice(0, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedInfo(`Pedido ${orderNum}`);
      setCustomerName('');
      setCustomerCompany('');
      setCustomerPhone('');
      setCustomerEmail('');
      setOrderNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'orders');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (quoteName.trim().length < 2 || quotePhone.trim().length < 6 || !quoteEmail.includes('@')) {
      setFormError('Verifique nome, telefone/WhatsApp e email válidos.');
      return;
    }

    const quoteNum = `COT-${Math.floor(100000 + Math.random() * 899999)}`;
    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : 'public_guest';
    const qty = Math.max(1, Math.min(10000000, Number(quoteQty) || 1000));

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'quotes'), {
        quoteNumber: quoteNum,
        ownerId: uid,
        requesterName: quoteName.trim().slice(0, 120),
        requesterEmail: quoteEmail.trim().slice(0, 120),
        requesterPhone: quotePhone.trim().slice(0, 40),
        market: quoteMarket.trim().slice(0, 100),
        grade: quoteGrade.trim().slice(0, 60),
        quantityKg: qty,
        incoterm: quoteIncoterm,
        offeredPriceUsd: 0,
        status: 'pending',
        notes: quoteNotes.trim().slice(0, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedInfo(`Cotação ${quoteNum}`);
      setQuoteName('');
      setQuoteEmail('');
      setQuotePhone('');
      setQuoteNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'quotes');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMessageSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (
      msgName.trim().length < 2 ||
      !msgEmail.includes('@') ||
      msgSubject.trim().length < 2 ||
      msgBody.trim().length < 5
    ) {
      setFormError('Preencha nome, email, assunto e mensagem (mínimo 5 caracteres).');
      return;
    }

    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : 'public_guest';
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contact_messages'), {
        ownerId: uid,
        name: msgName.trim().slice(0, 120),
        email: msgEmail.trim().slice(0, 120),
        phone: msgPhone.trim().slice(0, 40),
        subject: msgSubject.trim().slice(0, 140),
        message: msgBody.trim().slice(0, 1200),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedInfo('Mensagem enviada');
      setMsgName('');
      setMsgEmail('');
      setMsgPhone('');
      setMsgSubject('');
      setMsgBody('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'contact_messages');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Gallery Section */}
      <section id="gallery" className="py-20 border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#14532D] tracking-wide mb-2">
                Funhalouro · Inhambane · Armazéns & Pomares
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
                {tg.heading}
              </h2>
              <p className="mt-3 text-base text-stone-600 leading-relaxed">{tg.subheading}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
              {(
                [
                  ['all', tg.all],
                  ['production', tg.production],
                  ['trading', tg.trading],
                  ['processing', tg.processing],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGalleryFilter(key)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    galleryFilter === key
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item) => {
              const title =
                lang === 'en'
                  ? item.titleEn
                  : lang === 'fr'
                  ? item.titleFr
                  : lang === 'tsw'
                  ? item.titleTsw
                  : item.titlePt;
              const caption =
                lang === 'en'
                  ? item.captionEn
                  : lang === 'fr'
                  ? item.captionFr
                  : lang === 'tsw'
                  ? item.captionTsw
                  : item.captionPt;
              const isBroken = brokenImages[item.id];

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxId(item.id)}
                  className="group text-left border border-stone-200 rounded-xl overflow-hidden bg-[#FAFAF7] hover:border-stone-400 transition-colors flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full bg-stone-200 overflow-hidden">
                    {!isBroken ? (
                      <img
                        src={item.imageUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-emerald-950 to-stone-800 flex items-center justify-center p-6 text-white text-sm font-medium">
                        {title}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-black/50 px-2.5 py-1 rounded">
                        <ZoomIn className="w-3.5 h-3.5" />
                        Ampliar
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-stone-500 mb-1">{item.location}</div>
                    <h3 className="font-display text-base font-semibold text-stone-900 mb-1.5">
                      {title}
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{caption}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxId(null)}
        >
          <div
            className="max-w-3xl w-full bg-white rounded-xl overflow-hidden border border-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full bg-stone-900">
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.titlePt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxId(null)}
                aria-label="Fechar imagem"
                className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="text-xs text-[#14532D] font-medium mb-1">{lightboxItem.location}</div>
              <h4 className="font-display text-xl font-semibold text-stone-900 mb-2">
                {lang === 'en'
                  ? lightboxItem.titleEn
                  : lang === 'fr'
                  ? lightboxItem.titleFr
                  : lang === 'tsw'
                  ? lightboxItem.titleTsw
                  : lightboxItem.titlePt}
              </h4>
              <p className="text-sm text-stone-600">
                {lang === 'en'
                  ? lightboxItem.captionEn
                  : lang === 'fr'
                  ? lightboxItem.captionFr
                  : lang === 'tsw'
                  ? lightboxItem.captionTsw
                  : lightboxItem.captionPt}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Contact, Orders & Quotes Section */}
      <section id="contact" className="py-20 border-t border-stone-200 bg-[#FAFAF7]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#14532D] tracking-wide mb-2">
                  G&amp;BM · Distrito de Funhalouro
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
                  {tc.heading}
                </h2>
                <p className="mt-3 text-base text-stone-600 leading-relaxed">{tc.subheading}</p>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <UserCheck className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-stone-500">Responsável do Projeto</div>
                    <div className="text-sm font-semibold text-stone-900">{settings.projectLead}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-stone-500">Localização</div>
                    <div className="text-sm font-medium text-stone-900">{settings.location}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-stone-500">WhatsApp & Chamadas</div>
                    <a
                      href={`https://wa.me/258${settings.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-mono font-semibold text-stone-900 hover:text-[#14532D]"
                    >
                      +258 {settings.whatsapp}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-stone-500">Correio Eletrónico</div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-sm font-mono font-medium text-stone-900 hover:text-[#14532D]"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/258${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                  'Olá G&BM (Gil e Benedito Massingue) — Funhalouro, gostaria de tratar sobre castanha de caju.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{tc.whatsappBtn}</span>
              </a>
            </div>

            {/* Right Interactive Forms */}
            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200 mb-6">
                {(
                  [
                    ['order', tc.orderTab],
                    ['quote', tc.quoteTab],
                    ['message', tc.messageTab],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setActiveTab(key);
                      setSubmittedInfo(null);
                      setFormError(null);
                    }}
                    className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === key
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {submittedInfo && (
                <div className="mb-6 p-4 rounded-lg border border-emerald-200 bg-emerald-50 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-stone-900">
                      {tc.successTitle} ({submittedInfo})
                    </div>
                    <p className="text-xs text-stone-700 mt-1">{tc.successText}</p>
                  </div>
                </div>
              )}

              {formError && (
                <div className="mb-5 p-3.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-800 font-medium">
                  {formError}
                </div>
              )}

              {activeTab === 'order' && (
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setOrderType('buy_from_gib')}
                      className={`py-2 text-xs font-medium rounded-md transition-colors ${
                        orderType === 'buy_from_gib'
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-700 hover:text-stone-900'
                      }`}
                    >
                      Comprar da G&amp;BM
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('sell_to_gib')}
                      className={`py-2 text-xs font-medium rounded-md transition-colors ${
                        orderType === 'sell_to_gib'
                          ? 'bg-[#B45309] text-white'
                          : 'text-stone-700 hover:text-stone-900'
                      }`}
                    >
                      Vender Safra à G&amp;BM
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Nome Completo *</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ex.: António Sitoe"
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Empresa / Associação</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={customerCompany}
                        onChange={(e) => setCustomerCompany(e.target.value)}
                        placeholder="Opcional"
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">WhatsApp / Telefone *</label>
                      <input
                        type="tel"
                        required
                        maxLength={40}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+258 84 ..."
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        maxLength={120}
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="nome@empresa.mz"
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Produto</label>
                      <select
                        value={productCode}
                        onChange={(e) => setProductCode(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.code}>
                            {p.code} · {p.namePt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Quantidade (kg)</label>
                      <input
                        type="number"
                        min={1}
                        max={10000000}
                        required
                        value={orderQty}
                        onChange={(e) => setOrderQty(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Mercado / Destino</label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={destinationMarket}
                        onChange={(e) => setDestinationMarket(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Observações do Lote</label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Indique zona de entrega/recolha, embalagem desejada ou prazo."
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? 'A registar pedido...' : tc.submitOrder}
                  </button>
                </form>
              )}

              {activeTab === 'quote' && (
                <form onSubmit={handleQuoteSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Nome / Comprador *</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={quoteName}
                        onChange={(e) => setQuoteName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">WhatsApp / Telefone *</label>
                      <input
                        type="tel"
                        required
                        maxLength={40}
                        value={quotePhone}
                        onChange={(e) => setQuotePhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Email Corporativo *</label>
                      <input
                        type="email"
                        required
                        maxLength={120}
                        value={quoteEmail}
                        onChange={(e) => setQuoteEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Mercado de Destino</label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={quoteMarket}
                        onChange={(e) => setQuoteMarket(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Calibre / Grau</label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={quoteGrade}
                        onChange={(e) => setQuoteGrade(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Volume (kg)</label>
                      <input
                        type="number"
                        min={1}
                        max={10000000}
                        required
                        value={quoteQty}
                        onChange={(e) => setQuoteQty(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Incoterm</label>
                      <select
                        value={quoteIncoterm}
                        onChange={(e) =>
                          setQuoteIncoterm(
                            e.target.value as
                              | 'EXW Funhalouro'
                              | 'EXW Massinga'
                              | 'FOB Maputo'
                              | 'FOB Nacala'
                              | 'CIF'
                              | 'Local'
                          )
                        }
                        className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      >
                        <option value="EXW Funhalouro">EXW Funhalouro</option>
                        <option value="FOB Maputo">FOB Maputo</option>
                        <option value="FOB Nacala">FOB Nacala</option>
                        <option value="CIF">CIF</option>
                        <option value="Local">Local</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Especificações Adicionais</label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      value={quoteNotes}
                      onChange={(e) => setQuoteNotes(e.target.value)}
                      placeholder="Ex.: Contentor 20ft, inspeção SGS, carta de crédito ou transferência."
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? 'A enviar cotação...' : tc.submitQuote}
                  </button>
                </form>
              )}

              {activeTab === 'message' && (
                <form onSubmit={handleMessageSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Seu Nome *</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={msgName}
                        onChange={(e) => setMsgName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        maxLength={120}
                        value={msgEmail}
                        onChange={(e) => setMsgEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Telefone / WhatsApp</label>
                      <input
                        type="tel"
                        maxLength={40}
                        value={msgPhone}
                        onChange={(e) => setMsgPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Assunto *</label>
                      <input
                        type="text"
                        required
                        maxLength={140}
                        value={msgSubject}
                        onChange={(e) => setMsgSubject(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Mensagem *</label>
                    <textarea
                      rows={4}
                      required
                      maxLength={1200}
                      value={msgBody}
                      onChange={(e) => setMsgBody(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] focus:outline-none focus:border-[#14532D]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? 'A enviar mensagem...' : tc.submitMessage}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
