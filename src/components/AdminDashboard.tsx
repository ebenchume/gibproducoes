import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Lock,
  LogOut,
  Package,
  Plus,
  Printer,
  RefreshCw,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_FARMER_ALERTS,
  DEFAULT_FINANCIAL_RECORDS,
  DEFAULT_MARKET_PRICES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults';
import { formatCurrencyValue } from '../data/translations';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  ContactMessage,
  Currency,
  FarmerAlert,
  FinancialRecord,
  FinancialTxType,
  MarketPrice,
  OrderRecord,
  OrderStatus,
  Product,
  QuoteRecord,
  QuoteStatus,
  SiteSettings,
} from '../types';
import { GibLogo } from './GibLogo';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  products: Product[];
  marketPrices: MarketPrice[];
  alerts: FarmerAlert[];
  settings: SiteSettings;
  onRefreshPublicData: () => Promise<void>;
  onClose: () => void;
}

export function AdminDashboard({
  user,
  isAdmin,
  currency,
  onCurrencyChange,
  products,
  marketPrices,
  alerts,
  settings,
  onRefreshPublicData,
  onClose,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'markets' | 'content' | 'financial'>(
    'orders'
  );
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);

  // Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [finTxFilter, setFinTxFilter] = useState<string>('all');

  // Editable Settings State
  const [editSettings, setEditSettings] = useState<SiteSettings>(settings);
  useEffect(() => {
    setEditSettings(settings);
  }, [settings]);

  // New Alert Form
  const [alertTitlePt, setAlertTitlePt] = useState('');
  const [alertBodyPt, setAlertBodyPt] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'info' | 'warning' | 'urgent'>('info');
  const [alertZone, setAlertZone] = useState('Funhalouro Sede · Tome');
  const [alertSeason, setAlertSeason] = useState('Colheita & Secagem');

  // New Product Form
  const [newProdCode, setNewProdCode] = useState('');
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<'raw' | 'kernel' | 'roasted' | 'byproduct'>('kernel');
  const [newProdBuyMzn, setNewProdBuyMzn] = useState(340);
  const [newProdSellMzn, setNewProdSellMzn] = useState(490);
  const [newProdStockKg, setNewProdStockKg] = useState(5000);

  // New Financial Record Form
  const [finRef, setFinRef] = useState('EXP-2026-13');
  const [finMonth, setFinMonth] = useState('2026-12');
  const [finType, setFinType] = useState<FinancialTxType>('sale_export');
  const [finPartner, setFinPartner] = useState('');
  const [finMarket, setFinMarket] = useState('Vietname (CIF)');
  const [finGrade, setFinGrade] = useState('RCN KOR 48+');
  const [finVolKg, setFinVolKg] = useState(18000);
  const [finRevMzn, setFinRevMzn] = useState(1650000);
  const [finCostMzn, setFinCostMzn] = useState(1050000);

  async function loadAdminCollections() {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ordSnap, quoSnap, msgSnap, finSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'quotes'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'financial_records'), orderBy('periodMonth', 'asc'), limit(100))),
      ]);

      setOrders(
        ordSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
      );
      setQuotes(
        quoSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuoteRecord, 'id'>) }))
      );
      setMessages(
        msgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
      );
      setFinancials(
        finSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FinancialRecord, 'id'>) }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_collections');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      void loadAdminCollections();
    }
  }, [isAdmin]);

  async function handleSeedFirestore() {
    setLoading(true);
    setNotice(null);
    try {
      const batch = writeBatch(db);
      DEFAULT_PRODUCTS.forEach((p) => {
        const { id, ...rest } = p;
        batch.set(doc(db, 'products', id), { ...rest, updatedAt: serverTimestamp() });
      });
      DEFAULT_MARKET_PRICES.forEach((m) => {
        const { id, ...rest } = m;
        batch.set(doc(db, 'market_prices', id), { ...rest, updatedAt: serverTimestamp() });
      });
      DEFAULT_FARMER_ALERTS.forEach((a) => {
        const { id, ...rest } = a;
        batch.set(doc(db, 'farmer_alerts', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      batch.set(doc(db, 'site_settings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      DEFAULT_FINANCIAL_RECORDS.forEach((f) => {
        const { id, ...rest } = f;
        batch.set(doc(db, 'financial_records', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      await Promise.all([onRefreshPublicData(), loadAdminCollections()]);
      setNotice('Base de dados Firestore inicializada com catálogo, cotações, alertas e registos financeiros.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seed_firestore');
    } finally {
      setLoading(false);
    }
  }

  async function handleOrderStatusUpdate(orderId: string, status: OrderStatus) {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setNotice(`Estado do pedido atualizado para "${status}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  }

  async function handleQuoteUpdate(quoteId: string, status: QuoteStatus, offeredPriceUsd: number) {
    try {
      await updateDoc(doc(db, 'quotes', quoteId), {
        status,
        offeredPriceUsd,
        updatedAt: serverTimestamp(),
      });
      setQuotes((prev) =>
        prev.map((q) => (q.id === quoteId ? { ...q, status, offeredPriceUsd } : q))
      );
      setNotice('Cotação atualizada com sucesso.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `quotes/${quoteId}`);
    }
  }

  async function handleMessageStatus(msgId: string, status: 'new' | 'read' | 'replied') {
    try {
      await updateDoc(doc(db, 'contact_messages', msgId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, status } : m)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contact_messages/${msgId}`);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...editSettings,
        updatedAt: serverTimestamp(),
      });
      await onRefreshPublicData();
      setNotice('Definições da empresa e taxas de câmbio atualizadas.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
    }
  }

  async function handleUpdateMarketPrice(item: MarketPrice, newBuy: number, newSell: number) {
    try {
      const { id, ...rest } = item;
      await setDoc(doc(db, 'market_prices', id), {
        ...rest,
        buyPriceUsdPerKg: newBuy,
        sellPriceUsdPerKg: newSell,
        updatedAt: serverTimestamp(),
      });
      await onRefreshPublicData();
      setNotice(`Cotação ${item.marketName} atualizada.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `market_prices/${item.id}`);
    }
  }

  async function handleCreateAlert(e: React.FormEvent) {
    e.preventDefault();
    if (alertTitlePt.trim().length < 3 || alertBodyPt.trim().length < 5) return;
    try {
      await addDoc(collection(db, 'farmer_alerts'), {
        titlePt: alertTitlePt.trim().slice(0, 140),
        titleEn: alertTitlePt.trim().slice(0, 140),
        titleFr: alertTitlePt.trim().slice(0, 140),
        bodyPt: alertBodyPt.trim().slice(0, 800),
        bodyEn: alertBodyPt.trim().slice(0, 800),
        bodyFr: alertBodyPt.trim().slice(0, 800),
        severity: alertSeverity,
        zone: alertZone.trim().slice(0, 80),
        seasonPhase: alertSeason.trim().slice(0, 60),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAlertTitlePt('');
      setAlertBodyPt('');
      await onRefreshPublicData();
      setNotice('Novo alerta para agricultores publicado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'farmer_alerts');
    }
  }

  async function handleDeleteAlert(id: string) {
    try {
      await deleteDoc(doc(db, 'farmer_alerts', id));
      await onRefreshPublicData();
      setNotice('Alerta removido.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `farmer_alerts/${id}`);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = newProdCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (cleanCode.length < 2 || newProdName.trim().length < 2) return;
    try {
      const sellUsd = Number((newProdSellMzn / settings.fxUsdToMzn).toFixed(2));
      await setDoc(doc(db, 'products', `prod-${cleanCode.toLowerCase()}`), {
        code: cleanCode,
        namePt: newProdName.trim().slice(0, 120),
        nameEn: newProdName.trim().slice(0, 120),
        nameFr: newProdName.trim().slice(0, 120),
        category: newProdCategory,
        descPt: 'Lote selecionado pela equipa G&BM em Funhalouro com rastreabilidade garantida.',
        descEn: 'Selected lot by G&BM Funhalouro team with full farmgate traceability.',
        descFr: 'Lot sélectionné par G&BM Funhalouro avec traçabilité complète.',
        origin: 'Funhalouro, Inhambane',
        gradeSpec: 'Qualidade Exportação G&BM',
        buyPriceMzn: Number(newProdBuyMzn),
        sellPriceMzn: Number(newProdSellMzn),
        sellPriceUsd: sellUsd,
        unit: 'kg',
        minOrderKg: 50,
        stockKg: Number(newProdStockKg),
        imageUrl: '/src/assets/images/cashew_processing_kernels_1797337355257.jpg',
        active: true,
        updatedAt: serverTimestamp(),
      });
      setNewProdCode('');
      setNewProdName('');
      await onRefreshPublicData();
      setNotice(`Produto ${cleanCode} adicionado ao catálogo.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'products');
    }
  }

  async function handleAddFinancialRecord(e: React.FormEvent) {
    e.preventDefault();
    if (!finPartner.trim() || !finRef.trim()) return;
    const rev = finType === 'purchase_farmer' || finType === 'processing_cost' || finType === 'logistics_cost' ? 0 : Number(finRevMzn);
    const cost = Number(finCostMzn);
    const margin = rev - cost;

    try {
      await addDoc(collection(db, 'financial_records'), {
        reference: finRef.trim().slice(0, 40),
        periodMonth: finMonth,
        txType: finType,
        partner: finPartner.trim().slice(0, 120),
        market: finMarket.trim().slice(0, 80),
        grade: finGrade.trim().slice(0, 40),
        volumeKg: Number(finVolKg),
        revenueMzn: rev,
        costMzn: cost,
        marginMzn: margin,
        fxRateUsd: settings.fxUsdToMzn,
        status: 'settled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFinPartner('');
      await loadAdminCollections();
      setNotice('Lançamento financeiro registado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'financial_records');
    }
  }

  // Financial report dataset (uses live Firestore financials if seeded, or defaults preview)
  const effectiveFinancials = financials.length > 0 ? financials : DEFAULT_FINANCIAL_RECORDS;

  const filteredFinancials = useMemo(() => {
    if (finTxFilter === 'all') return effectiveFinancials;
    return effectiveFinancials.filter((f) => f.txType === finTxFilter);
  }, [effectiveFinancials, finTxFilter]);

  const financialSummary = useMemo(() => {
    let totalRevenue = 0;
    let totalCost = 0;
    let totalVolumeKg = 0;

    const monthlyMap: Record<string, { month: string; revenue: number; cost: number; margin: number }> = {};
    const marketMap: Record<string, number> = {};

    effectiveFinancials.forEach((rec) => {
      totalRevenue += rec.revenueMzn;
      totalCost += rec.costMzn;
      totalVolumeKg += rec.volumeKg;

      if (!monthlyMap[rec.periodMonth]) {
        monthlyMap[rec.periodMonth] = { month: rec.periodMonth, revenue: 0, cost: 0, margin: 0 };
      }
      monthlyMap[rec.periodMonth].revenue += rec.revenueMzn;
      monthlyMap[rec.periodMonth].cost += rec.costMzn;
      monthlyMap[rec.periodMonth].margin += rec.marginMzn;

      if (rec.revenueMzn > 0) {
        marketMap[rec.market] = (marketMap[rec.market] || 0) + rec.revenueMzn;
      }
    });

    const netMargin = totalRevenue - totalCost;
    const marginPct = totalRevenue > 0 ? (netMargin / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalCost,
      netMargin,
      marginPct,
      totalVolumeTons: totalVolumeKg / 1000,
      monthly: Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month)),
      byMarket: Object.entries(marketMap).sort((a, b) => b[1] - a[1]),
    };
  }, [effectiveFinancials]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const statusOk = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const searchOk =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  function exportCsv(filename: string, headers: string[], rows: (string | number)[][]) {
    const csv = [
      headers.join(','),
      ...rows.map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Auth Gate if not signed in or not admin
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] flex flex-col">
        <header className="bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GibLogo className="w-8 h-8" />
            <span className="font-display text-lg font-bold text-stone-900">G&amp;BM · Administração</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-100"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Site</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-xl p-8">
            <div className="w-11 h-11 rounded-lg bg-[#14532D]/10 flex items-center justify-center mb-5">
              <Lock className="w-5 h-5 text-[#14532D]" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-stone-900 mb-2">
              Acesso ao Painel Administrativo
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              Área reservada à gestão da G&amp;BM (Gil e Benedito Massingue). Entre com a conta Google autorizada para gerir pedidos, cotações, alertas agrícolas, catálogo e relatórios financeiros.
            </p>

            {user && !isAdmin && (
              <div className="mb-5 p-4 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900">
                A conta <strong>{user.email}</strong> não possui privilégios de administrador configurados. Entre com a conta administrativa autorizada.
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223] transition-colors"
              >
                {user ? 'Trocar Conta Google' : 'Entrar com Google'}
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="w-full py-2.5 px-4 border border-stone-300 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-100 transition-colors"
                >
                  Terminar Sessão
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-white border-b border-stone-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Site Público</span>
          </button>
          <span className="text-stone-300">/</span>
          <div className="flex items-center gap-2.5">
            <GibLogo className="w-7 h-7" />
            <span className="font-display font-semibold text-stone-900">
              Painel Administrativo G&amp;BM · Funhalouro
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
            {(['MZN', 'USD', 'EUR', 'ZAR'] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onCurrencyChange(c)}
                className={`px-2.5 py-1 text-xs font-mono rounded ${
                  currency === c ? 'bg-[#14532D] text-white' : 'text-stone-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleSeedFirestore()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 rounded-lg bg-white hover:bg-stone-50"
          >
            <Database className="w-3.5 h-3.5 text-[#14532D]" />
            <span>Sincronizar Dados Iniciais</span>
          </button>

          <button
            type="button"
            onClick={() => void loadAdminCollections()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 rounded-lg bg-white hover:bg-stone-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>

          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair ({user.email})</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex-1">
        {notice && (
          <div className="mb-6 p-4 rounded-lg border border-emerald-200 bg-emerald-50 flex items-center justify-between text-sm text-stone-900 print:hidden">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#14532D]" />
              {notice}
            </span>
            <button type="button" onClick={() => setNotice(null)} className="text-xs underline">
              Fechar
            </button>
          </div>
        )}

        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-stone-200 pb-4 print:hidden">
          {(
            [
              ['orders', 'Pedidos & Cotações', ShoppingCart],
              ['markets', 'Preços & Câmbio', BarChart3],
              ['content', 'Conteúdo, Produtos & Alertas', Package],
              ['financial', 'Relatórios Financeiros', FileText],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === key
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: ORDERS & QUOTES */}
        {activeTab === 'orders' && (
          <div className="space-y-10">
            {/* Orders Section */}
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-stone-900">
                    Gestão de Pedidos ({filteredOrders.length})
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Ordens de compra de clientes e vendas de produtores à G&amp;BM
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Pesquisar pedido ou cliente..."
                    className="px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF7]"
                  />
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF7]"
                  >
                    <option value="all">Todos os Estados</option>
                    <option value="pending">Pendente</option>
                    <option value="reviewing">Em Análise</option>
                    <option value="confirmed">Confirmado</option>
                    <option value="shipped">Em Trânsito</option>
                    <option value="completed">Concluído</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        'gebm-pedidos.csv',
                        ['Numero', 'Tipo', 'Cliente', 'Telefone', 'Produto', 'Qtd_Kg', 'Total_MZN', 'Estado'],
                        filteredOrders.map((o) => [
                          o.orderNumber,
                          o.orderType,
                          o.customerName,
                          o.customerPhone,
                          o.productName,
                          o.quantityKg,
                          o.totalMzn,
                          o.status,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 rounded-lg hover:bg-stone-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-10 text-center text-sm text-stone-500">
                  Nenhum pedido registado ainda. Os pedidos enviados pelo formulário público aparecerão aqui imediatamente.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
                        <th className="py-3 px-4">Nº Pedido</th>
                        <th className="py-3 px-4">Cliente / Contacto</th>
                        <th className="py-3 px-4">Operação & Produto</th>
                        <th className="py-3 px-4 text-right">Volume</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-stone-50">
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-stone-900">
                            {o.orderNumber}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-stone-900">{o.customerName}</div>
                            <div className="text-xs text-stone-500">
                              {o.customerPhone} · {o.customerEmail}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-xs font-medium text-[#14532D]">
                              {o.orderType === 'buy_from_gib' ? 'Venda G&BM' : 'Compra Produtor'}
                            </div>
                            <div className="text-xs text-stone-700">
                              {o.productName} ({o.destinationMarket})
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                            {o.quantityKg.toLocaleString('pt-PT')} kg
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold">
                            {formatCurrencyValue(o.totalMzn, currency, settings)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={o.status}
                              onChange={(e) =>
                                void handleOrderStatusUpdate(o.id, e.target.value as OrderStatus)
                              }
                              className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-md bg-white"
                            >
                              <option value="pending">Pendente</option>
                              <option value="reviewing">Em Análise</option>
                              <option value="confirmed">Confirmado</option>
                              <option value="shipped">Em Trânsito</option>
                              <option value="completed">Concluído</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quotes Section */}
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-stone-200">
                <h2 className="font-display text-xl font-semibold text-stone-900">
                  Pedidos de Cotação Export & Nacional ({quotes.length})
                </h2>
              </div>

              {quotes.length === 0 ? (
                <div className="p-10 text-center text-sm text-stone-500">
                  Sem pedidos de cotação registados no momento.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
                        <th className="py-3 px-4">Ref.</th>
                        <th className="py-3 px-4">Solicitante</th>
                        <th className="py-3 px-4">Mercado / Incoterm</th>
                        <th className="py-3 px-4 text-right">Qtd (kg)</th>
                        <th className="py-3 px-4 text-right">Oferta (USD)</th>
                        <th className="py-3 px-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {quotes.map((q) => (
                        <tr key={q.id}>
                          <td className="py-3 px-4 font-mono text-xs font-semibold">{q.quoteNumber}</td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-stone-900">{q.requesterName}</div>
                            <div className="text-xs text-stone-500">{q.requesterPhone} · {q.requesterEmail}</div>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <div className="font-medium">{q.market}</div>
                            <div className="text-stone-500">{q.grade} · {q.incoterm}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                            {q.quantityKg.toLocaleString('pt-PT')}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <input
                              type="number"
                              defaultValue={q.offeredPriceUsd}
                              onBlur={(e) =>
                                void handleQuoteUpdate(q.id, q.status, Number(e.target.value))
                              }
                              className="w-24 px-2 py-1 text-right font-mono text-xs border border-stone-300 rounded"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={q.status}
                              onChange={(e) =>
                                void handleQuoteUpdate(
                                  q.id,
                                  e.target.value as QuoteStatus,
                                  q.offeredPriceUsd
                                )
                              }
                              className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-md bg-white"
                            >
                              <option value="pending">Pendente</option>
                              <option value="quoted">Cotado</option>
                              <option value="accepted">Aceite</option>
                              <option value="rejected">Rejeitado</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MARKET PRICES & FX */}
        {activeTab === 'markets' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-stone-200 rounded-xl p-6"
            >
              <h2 className="font-display text-xl font-semibold text-stone-900 mb-4">
                Taxas de Câmbio de Referência (Base MZN)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">1 USD em MZN</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editSettings.fxUsdToMzn}
                    onChange={(e) =>
                      setEditSettings((s) => ({ ...s, fxUsdToMzn: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">1 EUR em MZN</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editSettings.fxEurToMzn}
                    onChange={(e) =>
                      setEditSettings((s) => ({ ...s, fxEurToMzn: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">1 ZAR em MZN</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editSettings.fxZarToMzn}
                    onChange={(e) =>
                      setEditSettings((s) => ({ ...s, fxZarToMzn: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#114223]"
              >
                Guardar Taxas de Câmbio
              </button>
            </form>

            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-stone-200">
                <h2 className="font-display text-xl font-semibold text-stone-900">
                  Cotações Nacionais e Internacionais (USD/kg)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Altere os preços de compra ou venda e clique em Guardar na respetiva linha.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
                      <th className="py-3 px-4">Praça / Mercado</th>
                      <th className="py-3 px-4">Grau</th>
                      <th className="py-3 px-4 text-right">Compra (USD/kg)</th>
                      <th className="py-3 px-4 text-right">Venda (USD/kg)</th>
                      <th className="py-3 px-4 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {marketPrices.map((m) => (
                      <MarketPriceRow
                        key={m.id}
                        item={m}
                        onSave={(b, s) => void handleUpdateMarketPrice(m, b, s)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONTENT, PRODUCTS & ALERTS */}
        {activeTab === 'content' && (
          <div className="space-y-8">
            {/* Story & Contact Settings */}
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold text-stone-900">
                Conteúdo Institucional da G&amp;BM
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Responsável</label>
                  <input
                    type="text"
                    value={editSettings.projectLead}
                    onChange={(e) =>
                      setEditSettings((s) => ({ ...s, projectLead: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={editSettings.whatsapp}
                    onChange={(e) =>
                      setEditSettings((s) => ({ ...s, whatsapp: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={editSettings.email}
                    onChange={(e) =>
                      setEditSettings((s) => ({ ...s, email: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  História da Empresa (Português)
                </label>
                <textarea
                  rows={3}
                  value={editSettings.storyPt}
                  onChange={(e) => setEditSettings((s) => ({ ...s, storyPt: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#114223]"
              >
                Atualizar Conteúdo Institucional
              </button>
            </form>

            {/* Farmer Alerts Manager */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleCreateAlert}
                className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  Publicar Alerta para Agricultores
                </h3>
                <input
                  type="text"
                  required
                  placeholder="Título do alerta"
                  value={alertTitlePt}
                  onChange={(e) => setAlertTitlePt(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={alertSeverity}
                    onChange={(e) =>
                      setAlertSeverity(e.target.value as 'info' | 'warning' | 'urgent')
                    }
                    className="px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  >
                    <option value="info">Informação</option>
                    <option value="warning">Aviso</option>
                    <option value="urgent">Urgente</option>
                  </select>
                  <input
                    type="text"
                    value={alertZone}
                    onChange={(e) => setAlertZone(e.target.value)}
                    placeholder="Zona alvo"
                    className="px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
                <input
                  type="text"
                  value={alertSeason}
                  onChange={(e) => setAlertSeason(e.target.value)}
                  placeholder="Fase da época"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Instruções para os produtores de Funhalouro..."
                  value={alertBodyPt}
                  onChange={(e) => setAlertBodyPt(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#B45309] text-white text-xs font-medium rounded-lg hover:bg-[#92400E]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publicar Alerta</span>
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6">
                <h3 className="font-display text-lg font-semibold text-stone-900 mb-4">
                  Alertas Publicados ({alerts.length})
                </h3>
                <div className="space-y-3">
                  {alerts.map((a) => (
                    <div
                      key={a.id}
                      className="p-4 rounded-lg border border-stone-200 bg-[#FAFAF7] flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="text-xs font-medium text-[#B45309] mb-0.5">
                          {a.severity.toUpperCase()} · {a.zone}
                        </div>
                        <div className="text-sm font-semibold text-stone-900">{a.titlePt}</div>
                        <p className="text-xs text-stone-600 mt-1">{a.bodyPt}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAlert(a.id)}
                        className="p-1.5 text-stone-400 hover:text-red-700"
                        aria-label="Remover alerta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Product Add & Contact Messages */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleCreateProduct}
                className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  Adicionar Produto ao Catálogo
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Código (ex: KRN-W450)"
                    value={newProdCode}
                    onChange={(e) => setNewProdCode(e.target.value)}
                    className="px-3 py-2 text-sm font-mono border border-stone-300 rounded-lg"
                  />
                  <select
                    value={newProdCategory}
                    onChange={(e) =>
                      setNewProdCategory(
                        e.target.value as 'raw' | 'kernel' | 'roasted' | 'byproduct'
                      )
                    }
                    className="px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  >
                    <option value="raw">Em Bruto (RCN)</option>
                    <option value="kernel">Amêndoa Branca</option>
                    <option value="roasted">Torrada</option>
                    <option value="byproduct">Subprodutos</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Nome do Produto (PT)"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-500 mb-1">Compra (MZN)</label>
                    <input
                      type="number"
                      value={newProdBuyMzn}
                      onChange={(e) => setNewProdBuyMzn(Number(e.target.value))}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-500 mb-1">Venda (MZN)</label>
                    <input
                      type="number"
                      value={newProdSellMzn}
                      onChange={(e) => setNewProdSellMzn(Number(e.target.value))}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-500 mb-1">Stock (kg)</label>
                    <input
                      type="number"
                      value={newProdStockKg}
                      onChange={(e) => setNewProdStockKg(Number(e.target.value))}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#114223]"
                >
                  Adicionar Produto
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6">
                <h3 className="font-display text-lg font-semibold text-stone-900 mb-4">
                  Mensagens de Contacto Recebidas ({messages.length})
                </h3>
                {messages.length === 0 ? (
                  <p className="text-sm text-stone-500">Nenhuma mensagem recebida ainda.</p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-lg border border-stone-200 bg-[#FAFAF7] space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-stone-900">
                            {m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''}
                          </span>
                          <select
                            value={m.status}
                            onChange={(e) =>
                              void handleMessageStatus(
                                m.id,
                                e.target.value as 'new' | 'read' | 'replied'
                              )
                            }
                            className="px-2 py-1 border border-stone-300 rounded bg-white text-xs"
                          >
                            <option value="new">Nova</option>
                            <option value="read">Lida</option>
                            <option value="replied">Respondida</option>
                          </select>
                        </div>
                        <div className="text-sm font-medium text-[#14532D]">{m.subject}</div>
                        <p className="text-xs text-stone-700 leading-relaxed">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DETAILED FINANCIAL PERFORMANCE REPORTS */}
        {activeTab === 'financial' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-stone-900">
                  Relatório Detalhado de Desempenho Financeiro
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Receitas de vendas nacionais/exportação, custos de aquisição ao produtor e margens líquidas
                </p>
              </div>
              <div className="flex items-center gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'gebm-relatorio-financeiro.csv',
                      ['Referencia', 'Mes', 'Tipo', 'Parceiro', 'Mercado', 'Grau', 'Volume_Kg', 'Receita_MZN', 'Custo_MZN', 'Margem_MZN'],
                      filteredFinancials.map((f) => [
                        f.reference,
                        f.periodMonth,
                        f.txType,
                        f.partner,
                        f.market,
                        f.grade,
                        f.volumeKg,
                        f.revenueMzn,
                        f.costMzn,
                        f.marginMzn,
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-stone-300 rounded-lg bg-white hover:bg-stone-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir Relatório</span>
                </button>
              </div>
            </div>

            {/* Financial KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-xs text-stone-500">Receita Bruta Acumulada</div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-[#14532D] mt-1">
                  {formatCurrencyValue(financialSummary.totalRevenue, currency, settings)}
                </div>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-xs text-stone-500">Custos Compra & Operação</div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-[#B45309] mt-1">
                  {formatCurrencyValue(financialSummary.totalCost, currency, settings)}
                </div>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-xs text-stone-500">Resultado / Margem Líquida</div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-stone-900 mt-1">
                  {formatCurrencyValue(financialSummary.netMargin, currency, settings)}
                </div>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-xs text-stone-500">Margem & Volume Transacionado</div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-stone-900 mt-1">
                  {financialSummary.marginPct.toFixed(1)}% · {financialSummary.totalVolumeTons.toFixed(1)} MT
                </div>
              </div>
            </div>

            {/* Monthly Bar Chart + Market Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6">
                <h3 className="font-display text-lg font-semibold text-stone-900 mb-4">
                  Desempenho Mensal (Receita vs. Custo)
                </h3>
                <div className="space-y-3">
                  {financialSummary.monthly.map((m) => {
                    const maxMonth = Math.max(
                      ...financialSummary.monthly.map((x) => Math.max(x.revenue, x.cost)),
                      1
                    );
                    const revW = (m.revenue / maxMonth) * 100;
                    const costW = (m.cost / maxMonth) * 100;
                    return (
                      <div key={m.month} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-medium text-stone-700">{m.month}</span>
                          <span className="font-mono tabular-nums text-stone-600">
                            Rec: {formatCurrencyValue(m.revenue, currency, settings)} · Custo:{' '}
                            {formatCurrencyValue(m.cost, currency, settings)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-2.5 bg-stone-100 rounded overflow-hidden">
                            <div
                              className="h-full bg-[#14532D] rounded"
                              style={{ width: `${revW}%` }}
                            />
                          </div>
                          <div className="h-2 bg-stone-100 rounded overflow-hidden">
                            <div
                              className="h-full bg-[#B45309] rounded"
                              style={{ width: `${costW}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6">
                <h3 className="font-display text-lg font-semibold text-stone-900 mb-4">
                  Receita por Mercado de Destino
                </h3>
                <div className="space-y-4">
                  {financialSummary.byMarket.map(([mkt, val]) => {
                    const pct =
                      financialSummary.totalRevenue > 0
                        ? (val / financialSummary.totalRevenue) * 100
                        : 0;
                    return (
                      <div key={mkt}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-stone-800">{mkt}</span>
                          <span className="font-mono tabular-nums text-stone-700">
                            {formatCurrencyValue(val, currency, settings)} ({pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2.5 bg-stone-100 rounded overflow-hidden">
                          <div
                            className="h-full bg-[#14532D] rounded"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Add Financial Entry Form */}
            <form
              onSubmit={handleAddFinancialRecord}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-4 print:hidden"
            >
              <h3 className="font-display text-lg font-semibold text-stone-900">
                Registar Nova Transação Financeira
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <input
                  type="text"
                  required
                  value={finRef}
                  onChange={(e) => setFinRef(e.target.value)}
                  placeholder="Referência"
                  className="px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  pattern="^[0-9]{4}-[0-9]{2}$"
                  value={finMonth}
                  onChange={(e) => setFinMonth(e.target.value)}
                  placeholder="AAAA-MM"
                  className="px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                />
                <select
                  value={finType}
                  onChange={(e) => setFinType(e.target.value as FinancialTxType)}
                  className="px-3 py-2 text-xs border border-stone-300 rounded-lg"
                >
                  <option value="sale_export">Venda Exportação</option>
                  <option value="sale_national">Venda Nacional</option>
                  <option value="purchase_farmer">Compra ao Produtor</option>
                  <option value="processing_cost">Custo Processamento</option>
                  <option value="logistics_cost">Custo Logística</option>
                </select>
                <input
                  type="text"
                  required
                  value={finPartner}
                  onChange={(e) => setFinPartner(e.target.value)}
                  placeholder="Parceiro / Cliente"
                  className="px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={finMarket}
                  onChange={(e) => setFinMarket(e.target.value)}
                  placeholder="Mercado"
                  className="px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={finGrade}
                  onChange={(e) => setFinGrade(e.target.value)}
                  placeholder="Qualidade / Grau"
                  className="px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[11px] text-stone-500 mb-1">Volume (kg)</label>
                  <input
                    type="number"
                    value={finVolKg}
                    onChange={(e) => setFinVolKg(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-500 mb-1">Receita (MZN)</label>
                  <input
                    type="number"
                    value={finRevMzn}
                    onChange={(e) => setFinRevMzn(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-500 mb-1">Custo (MZN)</label>
                  <input
                    type="number"
                    value={finCostMzn}
                    onChange={(e) => setFinCostMzn(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#114223]"
                >
                  Registar Lançamento
                </button>
              </div>
            </form>

            {/* Detailed Financial Ledger Table */}
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  Razão Analítico de Operações ({filteredFinancials.length})
                </h3>
                <select
                  value={finTxFilter}
                  onChange={(e) => setFinTxFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-stone-300 rounded-lg bg-[#FAFAF7] print:hidden"
                >
                  <option value="all">Todas as Operações</option>
                  <option value="sale_export">Vendas Exportação</option>
                  <option value="sale_national">Vendas Nacionais</option>
                  <option value="purchase_farmer">Compras Produtores</option>
                  <option value="logistics_cost">Logística</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-stone-500">
                      <th className="py-3 px-4">Ref.</th>
                      <th className="py-3 px-4">Mês</th>
                      <th className="py-3 px-4">Parceiro & Mercado</th>
                      <th className="py-3 px-4">Grau</th>
                      <th className="py-3 px-4 text-right">Vol. (kg)</th>
                      <th className="py-3 px-4 text-right">Receita</th>
                      <th className="py-3 px-4 text-right">Custo</th>
                      <th className="py-3 px-4 text-right">Margem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {filteredFinancials.map((f) => (
                      <tr key={f.id} className="hover:bg-stone-50">
                        <td className="py-3 px-4 font-mono font-semibold text-stone-900">
                          {f.reference}
                        </td>
                        <td className="py-3 px-4 font-mono">{f.periodMonth}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-stone-900">{f.partner}</div>
                          <div className="text-stone-500">{f.market}</div>
                        </td>
                        <td className="py-3 px-4 font-mono">{f.grade}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {f.volumeKg.toLocaleString('pt-PT')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#14532D] font-medium">
                          {formatCurrencyValue(f.revenueMzn, currency, settings)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-700">
                          {formatCurrencyValue(f.costMzn, currency, settings)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${
                            f.marginMzn >= 0 ? 'text-emerald-700' : 'text-[#B45309]'
                          }`}
                        >
                          {formatCurrencyValue(f.marginMzn, currency, settings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MarketPriceRow({
  item,
  onSave,
}: {
  item: MarketPrice;
  onSave: (buy: number, sell: number) => void;
}) {
  const [buy, setBuy] = useState(item.buyPriceUsdPerKg);
  const [sell, setSell] = useState(item.sellPriceUsdPerKg);

  return (
    <tr>
      <td className="py-3 px-4">
        <div className="font-medium text-stone-900">{item.marketName}</div>
        <div className="text-xs text-stone-500">{item.country}</div>
      </td>
      <td className="py-3 px-4 font-mono text-xs">{item.grade}</td>
      <td className="py-3 px-4 text-right">
        <input
          type="number"
          step="0.01"
          value={buy}
          onChange={(e) => setBuy(Number(e.target.value))}
          className="w-24 px-2 py-1 text-right font-mono text-xs border border-stone-300 rounded"
        />
      </td>
      <td className="py-3 px-4 text-right">
        <input
          type="number"
          step="0.01"
          value={sell}
          onChange={(e) => setSell(Number(e.target.value))}
          className="w-24 px-2 py-1 text-right font-mono text-xs border border-stone-300 rounded"
        />
      </td>
      <td className="py-3 px-4 text-right">
        <button
          type="button"
          onClick={() => onSave(buy, sell)}
          className="px-3 py-1.5 text-xs font-medium bg-[#14532D] text-white rounded hover:bg-[#114223]"
        >
          Guardar
        </button>
      </td>
    </tr>
  );
}
