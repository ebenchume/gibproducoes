import { Language } from '../types';

export const TRANSLATIONS: Record<
  Language,
  {
    nav: {
      history: string;
      products: string;
      markets: string;
      weather: string;
      contact: string;
      admin: string;
    };
    hero: {
      locationTag: string;
      title: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      leadLabel: string;
      kpi1Label: string;
      kpi1Value: string;
      kpi2Label: string;
      kpi2Value: string;
      kpi3Label: string;
      kpi3Value: string;
      kpi4Label: string;
      kpi4Value: string;
    };
    history: {
      heading: string;
      subheading: string;
      pillars: { num: string; title: string; text: string }[];
    };
    products: {
      heading: string;
      subheading: string;
      all: string;
      raw: string;
      kernel: string;
      roasted: string;
      byproduct: string;
      buyLabel: string;
      sellLabel: string;
      stockLabel: string;
      orderBtn: string;
      quoteBtn: string;
    };
    markets: {
      heading: string;
      subheading: string;
      converterTitle: string;
      amountLabel: string;
      unitLabel: string;
      currencyLabel: string;
      chartTitle: string;
      nationalScope: string;
      intlScope: string;
      allScope: string;
      liveLabel: string;
      pausedLabel: string;
      buyCol: string;
      sellCol: string;
      changeCol: string;
      incotermCol: string;
      corridorsHeading: string;
    };
    weather: {
      heading: string;
      subheading: string;
      dryingIndex: string;
      dryingGood: string;
      dryingModerate: string;
      dryingPoor: string;
      humidity: string;
      wind: string;
      rain: string;
      forecast7d: string;
      seasonsHeading: string;
      alertsHeading: string;
      allZones: string;
    };
    gallery: {
      heading: string;
      subheading: string;
      all: string;
      production: string;
      trading: string;
      processing: string;
    };
    contact: {
      heading: string;
      subheading: string;
      orderTab: string;
      quoteTab: string;
      messageTab: string;
      submitOrder: string;
      submitQuote: string;
      submitMessage: string;
      successTitle: string;
      successText: string;
      whatsappBtn: string;
    };
    footer: {
      projectLead: string;
      directContact: string;
      rights: string;
    };
  }
> = {
  pt: {
    nav: {
      history: 'História',
      products: 'Produtos',
      markets: 'Mercados',
      weather: 'Clima & Épocas',
      contact: 'Contacto',
      admin: 'Painel Admin',
    },
    hero: {
      locationTag: 'Distrito de Funhalouro · Inhambane · Moçambique',
      title: 'Produção, Compra e Exportação de Castanha de Caju de Funhalouro',
      subtitle:
        'Sedeada no distrito de Funhalouro, a G&BM (Gil e Benedito Massingue) liga os pomares familiares de Inhambane aos mercados nacionais e internacionais com qualidade KOR 48+, pesagem justa e cotações transparentes.',
      primaryCta: 'Solicitar Cotação / Pedido',
      secondaryCta: 'Ver Preços em Tempo Real',
      leadLabel: 'Direção do Projeto (G&BM)',
      kpi1Label: 'Compra Direta RCN',
      kpi1Value: '380+ Produtores',
      kpi2Label: 'Qualidade de Lote',
      kpi2Value: 'KOR 48–52 lbs',
      kpi3Label: 'Capacidade Armazém',
      kpi3Value: '450 Toneladas',
      kpi4Label: 'Corredores Export',
      kpi4Value: '6 Mercados Ativos',
    },
    history: {
      heading: 'Raízes em Funhalouro, Padrão Internacional',
      subheading:
        'A G&BM — Gil e Benedito Massingue nasce no distrito de Funhalouro e cresce com confiança mútua entre agricultores, processadores e compradores globais.',
      pillars: [
        {
          num: '01.',
          title: 'Compra Direta com Pagamento Justo',
          text: 'Adquirimos castanha em bruto diretamente nas zonas de Funhalouro Sede, Tome, Mavume e Tsenane com balanças aferidas e liquidação imediata.',
        },
        {
          num: '02.',
          title: 'Secagem, Teste KOR e Classificação',
          text: 'Cada lote passa por inspeção rigorosa de humidade (< 8%), teste de corte (outturn KOR 48+) e seleção de amêndoas W180, W240 e W320.',
        },
        {
          num: '03.',
          title: 'Logística Nacional e Exportação',
          text: 'Expedição estruturada em sacos de juta de 80 kg ou caixas a vácuo pelos portos de Maputo e Nacala para Ásia, Europa e Médio Oriente.',
        },
      ],
    },
    products: {
      heading: 'Catálogo de Castanha e Derivados G&BM',
      subheading:
        'Lotes disponíveis para compra comercial, retalho nacional e exportação contentorizada, ou receção de castanha em bruto.',
      all: 'Todos',
      raw: 'Em Bruto (RCN)',
      kernel: 'Amêndoa Branca',
      roasted: 'Torrada',
      byproduct: 'Partida & CNSL',
      buyLabel: 'Compra Produtor',
      sellLabel: 'Preço Venda',
      stockLabel: 'Disponível',
      orderBtn: 'Encomendar',
      quoteBtn: 'Pedir Cotação',
    },
    markets: {
      heading: 'Preços em Tempo Real, Câmbio e Mercados',
      subheading:
        'Acompanhe cotações nacionais e internacionais de compra e venda de castanha de caju, faça conversões instantâneas e explore corredores comerciais.',
      converterTitle: 'Conversor de Moeda e Lote',
      amountLabel: 'Quantidade',
      unitLabel: 'Unidade',
      currencyLabel: 'Moeda de Visualização',
      chartTitle: 'Evolução de Preços Compra vs. Venda (USD/kg)',
      nationalScope: 'Nacional',
      intlScope: 'Internacional',
      allScope: 'Todos os Mercados',
      liveLabel: 'Atualização Contínua Ativa',
      pausedLabel: 'Gráfico em Pausa',
      buyCol: 'Compra',
      sellCol: 'Venda',
      changeCol: 'Var. 24h',
      incotermCol: 'Incoterm',
      corridorsHeading: 'Possíveis Mercados de Compra e Venda',
    },
    weather: {
      heading: 'Meteorologia, Épocas e Alertas Agrícolas',
      subheading:
        'Dados meteorológicos em tempo real para Funhalouro (-23.08°S, 34.38°E), calendário fenológico da safra e alertas operacionais para agricultores.',
      dryingIndex: 'Índice de Secagem Solar',
      dryingGood: 'Condições Ideais de Secagem',
      dryingModerate: 'Secagem Moderada — Vigiar Humidade',
      dryingPoor: 'Risco de Chuva — Recolher Lotes',
      humidity: 'Humidade Relativa',
      wind: 'Vento',
      rain: 'Precipitação',
      forecast7d: 'Previsão 7 Dias · Funhalouro',
      seasonsHeading: 'Épocas de Produção do Caju em Inhambane',
      alertsHeading: 'Alertas Ativos para Agricultores',
      allZones: 'Todas as Zonas',
    },
    gallery: {
      heading: 'Galeria de Produção e Comercialização',
      subheading:
        'Registos reais das operações de colheita, secagem em esteiras, inspeção de qualidade, torrefação e logística de exportação.',
      all: 'Todas',
      production: 'Produção',
      trading: 'Comercialização',
      processing: 'Processamento',
    },
    contact: {
      heading: 'Pedidos, Cotações e Contacto Direto',
      subheading:
        'Registe uma ordem de compra ou venda, solicite cotação FOB/CIF ou envie uma mensagem direta para a equipa da G&BM (Gil e Benedito Massingue) em Funhalouro.',
      orderTab: 'Fazer Pedido (Compra/Venda)',
      quoteTab: 'Solicitar Cotação Export',
      messageTab: 'Mensagem Direta',
      submitOrder: 'Submeter Pedido à G&BM',
      submitQuote: 'Solicitar Cotação Formal',
      submitMessage: 'Enviar Mensagem',
      successTitle: 'Registo enviado com sucesso',
      successText: 'A nossa equipa comercial em Funhalouro recebeu o seu pedido e responderá em breve.',
      whatsappBtn: 'Falar no WhatsApp (847799760)',
    },
    footer: {
      projectLead: 'Projeto G&BM (Gil e Benedito Massingue) · Distrito de Funhalouro, Inhambane',
      directContact: 'WhatsApp: +258 847799760 · Email: ebenchume@sapo.mz',
      rights: '© 2026 echpro, ei — Todos os direitos reservados.',
    },
  },
  en: {
    nav: {
      history: 'Story',
      products: 'Products',
      markets: 'Markets',
      weather: 'Weather & Seasons',
      contact: 'Contact',
      admin: 'Admin Portal',
    },
    hero: {
      locationTag: 'Funhalouro District · Inhambane · Mozambique',
      title: 'Cashew Production, Sourcing and Export from Funhalouro',
      subtitle:
        'Headquartered in Funhalouro District, G&BM (Gil e Benedito Massingue) connects family cashew orchards across Inhambane directly to domestic and global buyers with KOR 48+ quality grading and live pricing.',
      primaryCta: 'Request Quote / Order',
      secondaryCta: 'Explore Live Prices',
      leadLabel: 'Project Directors (G&BM)',
      kpi1Label: 'Direct RCN Sourcing',
      kpi1Value: '380+ Growers',
      kpi2Label: 'Lot Quality',
      kpi2Value: 'KOR 48–52 lbs',
      kpi3Label: 'Warehouse Capacity',
      kpi3Value: '450 Metric Tons',
      kpi4Label: 'Export Corridors',
      kpi4Value: '6 Active Markets',
    },
    history: {
      heading: 'Rooted in Funhalouro, Built for Global Trade',
      subheading:
        'G&BM — Gil e Benedito Massingue is anchored in Funhalouro District, growing through fair partnerships between rural farmers, processors, and international buyers.',
      pillars: [
        {
          num: '01.',
          title: 'Direct Farmgate Purchasing',
          text: 'We buy raw cashew nuts directly across Funhalouro Sede, Tome, Mavume, and Tsenane using calibrated scales and prompt cash settlement.',
        },
        {
          num: '02.',
          title: 'Drying, KOR Testing & Grading',
          text: 'Every batch undergoes strict moisture verification (< 8%), cutting tests (KOR 48+ outturn), and precision W180, W240, and W320 kernel sorting.',
        },
        {
          num: '03.',
          title: 'Domestic & Port Export Logistics',
          text: 'Organized dispatch in 80 kg jute sacks or vacuum cartons via Maputo and Nacala ports to Asia, Europe, and the Middle East.',
        },
      ],
    },
    products: {
      heading: 'G&BM Cashew & Kernel Catalog',
      subheading:
        'Available lots for commercial purchase, domestic distribution, containerized export, or farmgate raw nut delivery.',
      all: 'All',
      raw: 'Raw (RCN)',
      kernel: 'White Kernels',
      roasted: 'Roasted',
      byproduct: 'Splits & CNSL',
      buyLabel: 'Farmgate Buy',
      sellLabel: 'Selling Price',
      stockLabel: 'Available Stock',
      orderBtn: 'Place Order',
      quoteBtn: 'Request Quote',
    },
    markets: {
      heading: 'Live Market Prices, FX Converter & Corridors',
      subheading:
        'Track national and international cashew buy/sell benchmarks, convert currencies instantaneously, and review active trade destinations.',
      converterTitle: 'Currency & Lot Calculator',
      amountLabel: 'Quantity',
      unitLabel: 'Unit',
      currencyLabel: 'Display Currency',
      chartTitle: 'Buy vs. Sell Price Trend (USD/kg)',
      nationalScope: 'National',
      intlScope: 'International',
      allScope: 'All Markets',
      liveLabel: 'Live Tick Stream Active',
      pausedLabel: 'Chart Paused',
      buyCol: 'Buy',
      sellCol: 'Sell',
      changeCol: '24h Chg',
      incotermCol: 'Incoterm',
      corridorsHeading: 'Potential Buying & Selling Markets',
    },
    weather: {
      heading: 'Meteorology, Harvest Seasons & Farmer Alerts',
      subheading:
        'Real-time weather monitoring for Funhalouro (-23.08°S, 34.38°E), annual cashew phenology calendar, and actionable grower advisories.',
      dryingIndex: 'Solar Drying Index',
      dryingGood: 'Ideal Drying Conditions',
      dryingModerate: 'Moderate Drying — Monitor Moisture',
      dryingPoor: 'Rain Risk — Shelter Raw Nuts',
      humidity: 'Relative Humidity',
      wind: 'Wind Speed',
      rain: 'Precipitation',
      forecast7d: '7-Day Forecast · Funhalouro',
      seasonsHeading: 'Inhambane Cashew Production Seasons',
      alertsHeading: 'Active Grower Alerts',
      allZones: 'All Zones',
    },
    gallery: {
      heading: 'Production & Trading Gallery',
      subheading:
        'Field operations from orchards and sun-drying mats to grading stations and export warehouse pallets.',
      all: 'All',
      production: 'Production',
      trading: 'Trading',
      processing: 'Processing',
    },
    contact: {
      heading: 'Orders, Quotes & Direct Contact',
      subheading:
        'Submit a buy or sell order, request formal FOB/CIF pricing, or message the G&BM (Gil e Benedito Massingue) desk in Funhalouro.',
      orderTab: 'Place Order (Buy/Sell)',
      quoteTab: 'Request Export Quote',
      messageTab: 'General Message',
      submitOrder: 'Submit Order to G&BM',
      submitQuote: 'Request Formal Quote',
      submitMessage: 'Send Message',
      successTitle: 'Submission received',
      successText: 'Our commercial desk in Funhalouro has recorded your request and will respond shortly.',
      whatsappBtn: 'Chat on WhatsApp (847799760)',
    },
    footer: {
      projectLead: 'G&BM (Gil e Benedito Massingue) · Funhalouro District, Inhambane',
      directContact: 'WhatsApp: +258 847799760 · Email: ebenchume@sapo.mz',
      rights: '© 2026 echpro, ei — All rights reserved.',
    },
  },
  fr: {
    nav: {
      history: 'Histoire',
      products: 'Produits',
      markets: 'Marchés',
      weather: 'Météo & Saisons',
      contact: 'Contact',
      admin: 'Portail Admin',
    },
    hero: {
      locationTag: 'District de Funhalouro · Inhambane · Mozambique',
      title: 'Production, Achat et Exportation de Noix de Cajou à Funhalouro',
      subtitle:
        'Basée dans le district de Funhalouro, G&BM (Gil e Benedito Massingue) relie les vergers familiaux d’Inhambane aux marchés nationaux et internationaux avec une qualité KOR 48+ et des cotations en direct.',
      primaryCta: 'Demander Devis / Commande',
      secondaryCta: 'Voir les Prix en Direct',
      leadLabel: 'Direction du Projet (G&BM)',
      kpi1Label: 'Collecte Directe RCN',
      kpi1Value: '380+ Producteurs',
      kpi2Label: 'Qualité des Lots',
      kpi2Value: 'KOR 48–52 lbs',
      kpi3Label: 'Capacité Entrepôt',
      kpi3Value: '450 Tonnes',
      kpi4Label: 'Corridors Export',
      kpi4Value: '6 Marchés Actifs',
    },
    history: {
      heading: 'Enracinés à Funhalouro, Tournés vers l’International',
      subheading:
        'G&BM — Gil e Benedito Massingue unit la tradition anacardière de Funhalouro à l’exigence logistique des marchés mondiaux.',
      pillars: [
        {
          num: '01.',
          title: 'Achat Direct aux Agriculteurs',
          text: 'Collecte directe à Funhalouro Sede, Tome, Mavume et Tsenane avec balances étalonnées et paiement rapide.',
        },
        {
          num: '02.',
          title: 'Séchage, Test KOR & Triage',
          text: 'Contrôle strict de l’humidité (< 8%), test de coupe KOR 48+ et calibrage des amandes W180, W240 et W320.',
        },
        {
          num: '03.',
          title: 'Logistique Nationale & Export',
          text: 'Expéditions en sacs de jute de 80 kg ou cartons sous vide via les ports de Maputo et Nacala.',
        },
      ],
    },
    products: {
      heading: 'Catalogue Cajou & Amandes G&BM',
      subheading:
        'Lots disponibles pour achat commercial, distribution nationale, exportation ou livraison de noix brutes.',
      all: 'Tous',
      raw: 'Noix Brute (RCN)',
      kernel: 'Amandes Blanches',
      roasted: 'Grillées',
      byproduct: 'Brisures & CNSL',
      buyLabel: 'Achat Producteur',
      sellLabel: 'Prix de Vente',
      stockLabel: 'Stock Disponible',
      orderBtn: 'Commander',
      quoteBtn: 'Devis',
    },
    markets: {
      heading: 'Prix en Direct, Change & Marchés Potentiels',
      subheading:
        'Suivez les cours nationaux et internationaux d’achat et de vente, convertissez les devises et explorez nos corridors commerciaux.',
      converterTitle: 'Convertisseur Devise & Lot',
      amountLabel: 'Quantité',
      unitLabel: 'Unité',
      currencyLabel: 'Devise d’Affichage',
      chartTitle: 'Évolution Prix Achat vs. Vente (USD/kg)',
      nationalScope: 'National',
      intlScope: 'International',
      allScope: 'Tous les Marchés',
      liveLabel: 'Flux Temps Réel Actif',
      pausedLabel: 'Graphique en Pause',
      buyCol: 'Achat',
      sellCol: 'Vente',
      changeCol: 'Var. 24h',
      incotermCol: 'Incoterm',
      corridorsHeading: 'Marchés Potentiels d’Achat et de Vente',
    },
    weather: {
      heading: 'Météorologie, Saisons & Alertes Agricoles',
      subheading:
        'Prévisions météo en direct pour Funhalouro (-23.08°S, 34.38°E), calendrier de production et alertes pour les producteurs.',
      dryingIndex: 'Indice de Séchage Solaire',
      dryingGood: 'Conditions Idéales de Séchage',
      dryingModerate: 'Séchage Modéré — Surveiller l’Humidité',
      dryingPoor: 'Risque de Pluie — Mettre à l’Abri',
      humidity: 'Humidité Relative',
      wind: 'Vent',
      rain: 'Précipitations',
      forecast7d: 'Prévisions 7 Jours · Funhalouro',
      seasonsHeading: 'Saisons de Production à Inhambane',
      alertsHeading: 'Alertes Actives aux Agriculteurs',
      allZones: 'Toutes les Zones',
    },
    gallery: {
      heading: 'Galerie de Production & Commercialisation',
      subheading:
        'Aperçu des vergers, du séchage sur nattes, du triage des amandes et de la logistique d’exportation.',
      all: 'Toutes',
      production: 'Production',
      trading: 'Commercialisation',
      processing: 'Transformation',
    },
    contact: {
      heading: 'Commandes, Devis & Contact Direct',
      subheading:
        'Soumettez une commande d’achat ou de vente, demandez un devis FOB/CIF ou écrivez à l’équipe G&BM (Gil e Benedito Massingue) à Funhalouro.',
      orderTab: 'Passer Commande',
      quoteTab: 'Demander un Devis',
      messageTab: 'Message Direct',
      submitOrder: 'Envoyer la Commande',
      submitQuote: 'Demander le Devis',
      submitMessage: 'Envoyer le Message',
      successTitle: 'Demande enregistrée',
      successText: 'Notre bureau commercial à Funhalouro a bien reçu votre demande et vous répondra rapidement.',
      whatsappBtn: 'Écrire sur WhatsApp (847799760)',
    },
    footer: {
      projectLead: 'Projet G&BM (Gil e Benedito Massingue) · District de Funhalouro, Inhambane',
      directContact: 'WhatsApp : +258 847799760 · Email : ebenchume@sapo.mz',
      rights: '© 2026 echpro, ei — Tous droits réservés.',
    },
  },
  tsw: {
    nav: {
      history: 'Matimu',
      products: 'Swixavisiwa',
      markets: 'Mabindzu',
      weather: 'Maxele & Nkarhi',
      contact: 'Ku Vulavurisana',
      admin: 'Xiyimo xa Admin',
    },
    hero: {
      locationTag: 'Xifundza xa Funhalouro · Inhambane · Moçambique',
      title: 'Ku Byala, Ku Xava ni Ku Xavisa Makaju ya Funhalouro',
      subtitle:
        'Yi kumeka ka xifundza xa Funhalouro, G&BM (Gil e Benedito Massingue) yi hlanganisa varimi va masimu ya makaju eInhambane ni vaxavi va tikweni ni matikweni ya le handle hi mpimo wa KOR 48+ ni minxavo yo lulama.',
      primaryCta: 'Kombela Nxavo / Odara',
      secondaryCta: 'Vona Minxavo ya Namunhla',
      leadLabel: 'Varhangeri va Phurojekti (G&BM)',
      kpi1Label: 'Ku Xava ka Varimi',
      kpi1Value: '380+ Varimi',
      kpi2Label: 'Mpimo wa Kaju',
      kpi2Value: 'KOR 48–52 lbs',
      kpi3Label: 'Ntamu wa Xitolo',
      kpi3Value: '450 wa Matoni',
      kpi4Label: 'Tindlela ta Export',
      kpi4Value: '6 wa Mabindzu',
    },
    history: {
      heading: 'Timitsu eFunhalouro, Mpimo wa Misava Hinkwayo',
      subheading:
        'G&BM — Gil e Benedito Massingue yi sungurile eFunhalouro naswona yi kula hi ku tshembana xikarhi ka varimi, vaxavisi ni vaxavi va le handle.',
      pillars: [
        {
          num: '01.',
          title: 'Ku Xava hi Ku Kongoma ni Ku Hakela hi Ku Hatlisa',
          text: 'Hi xava makaju ya mbisi eFunhalouro Sede, Tome, Mavume ni Tsenane hi xikalo xo kambiwa ni ku hakela mali xikan’we.',
        },
        {
          num: '02.',
          title: 'Ku Omisa, Xikambelo xa KOR ni Ku Hlawula',
          text: 'Ndzhwalo wun’wana ni wun’wana wu kambiwa munyu (< 8%), xikambelo xa ku tsema (KOR 48+) ni ku hlawula timongo ta W180, W240 ni W320.',
        },
        {
          num: '03.',
          title: 'Ku Rhumela Tikweni ni Matikweni ya Handle',
          text: 'Ku longha ka masaka ya 80 kg kumbe mabokisi mo pfariwa ku famba hi Maputo ni Nacala ku ya Asia, Europa ni Oriente Médio.',
        },
      ],
    },
    products: {
      heading: 'Swixavisiwa swa Kaju swa G&BM',
      subheading:
        'Makaju ni timongo leti kumekaka ku xaviwa tikweni, ku rhumela handle, kumbe ku amukela makaju ya mbisi ka varimi.',
      all: 'Hinkwaswo',
      raw: 'Makaju ya Mbisi (RCN)',
      kernel: 'Timongo to Basa',
      roasted: 'To Toxa',
      byproduct: 'To Pandzeka & CNSL',
      buyLabel: 'Ku Xava ka Murimi',
      sellLabel: 'Nxavo wo Xavisa',
      stockLabel: 'Leswi Nga Kona',
      orderBtn: 'Odara Sweswi',
      quoteBtn: 'Kombela Nxavo',
    },
    markets: {
      heading: 'Minxavo ya Sweswi, Ku Cinca Mali ni Mabindzu',
      subheading:
        'Languta minxavo yo xava ni yo xavisa ya makaju tikweni ni le handle, cinca timali xikan’we u vona tindlela ta mabindzu.',
      converterTitle: 'Ku Cinca Mali ni Mpimo wa Kaju',
      amountLabel: 'Mpimo',
      unitLabel: 'Xikalo',
      currencyLabel: 'Mali yo Komba',
      chartTitle: 'Ku Cinca ka Minxavo: Ku Xava vs. Ku Xavisa (USD/kg)',
      nationalScope: 'Tikweni',
      intlScope: 'Handle ka Tiko',
      allScope: 'Mabindzu Hinkwawo',
      liveLabel: 'Mahungu ya Sweswi ma Tirha',
      pausedLabel: 'Xifaniso xi Yimile',
      buyCol: 'Ku Xava',
      sellCol: 'Ku Xavisa',
      changeCol: '24h',
      incotermCol: 'Incoterm',
      corridorsHeading: 'Mabindzu yo Xava ni yo Xavisa Kaju',
    },
    weather: {
      heading: 'Xiyimo xa Maxele, Nkarhi wa Kaju ni Swilemukiso',
      subheading:
        'Mahungu ya maxele ya namunhla eFunhalouro (-23.08°S, 34.38°E), nkarhi wa ku vupfa ka kaju ni swilemukiso ka varimi.',
      dryingIndex: 'Mpimo wo Omisa hi Dambo',
      dryingGood: 'Nkarhi wo Saseka wo Omisa',
      dryingModerate: 'Ku Omisa ka le Xikarhi — Languta Munyu',
      dryingPoor: 'Khombo ra Mpfula — Hlengeleta Makaju',
      humidity: 'Munyu wa Moya',
      wind: 'Moya',
      rain: 'Mpfula',
      forecast7d: 'Mahungu ya 7 wa Masiku · Funhalouro',
      seasonsHeading: 'Nkarhi wo Byala ni Ku Tshovela eInhambane',
      alertsHeading: 'Swilemukiso ka Varimi',
      allZones: 'Miganga Hinkwayo',
    },
    gallery: {
      heading: 'Swifaniso swa Ntirho ni Mabindzu',
      subheading:
        'Swifaniso swa ku tshovela, ku omisa ka masangu, ku kamba mpimo ni xitolo xo rhumela handle.',
      all: 'Hinkwaswo',
      production: 'Ku Tshovela',
      trading: 'Mabindzu',
      processing: 'Ku Pandzela',
    },
    contact: {
      heading: 'Ku Odara, Ku Kombela Nxavo ni Ku Vulavurisana',
      subheading:
        'Rhumela xikombelo xo xava kumbe xo xavisa kaju, kombela nxavo wa FOB/CIF kumbe u tsalela ntlawa wa G&BM (Gil e Benedito Massingue) eFunhalouro.',
      orderTab: 'Rhumela Odara (Xava/Xavisa)',
      quoteTab: 'Kombela Nxavo wa Export',
      messageTab: 'Rhumela Mahungu',
      submitOrder: 'Rhumela Odara ka G&BM',
      submitQuote: 'Kombela Nxavo wa Ximfumo',
      submitMessage: 'Rhumela Mahungu',
      successTitle: 'Xikombelo xi amukeriwile',
      successText: 'Ntlawa wa hina eFunhalouro wu kumile xikombelo xa wena naswona wu ta ku hlamula hi ku hatlisa.',
      whatsappBtn: 'Vulavula ka WhatsApp (847799760)',
    },
    footer: {
      projectLead: 'Phurojekti G&BM (Gil e Benedito Massingue) · Xifundza xa Funhalouro, Inhambane',
      directContact: 'WhatsApp: +258 847799760 · Email: ebenchume@sapo.mz',
      rights: '© 2026 echpro, ei — Timfanelo hinkwato ti hlayisiwile.',
    },
  },
};

export function formatCurrencyValue(
  amountMzn: number,
  currency: 'MZN' | 'USD' | 'EUR' | 'ZAR',
  fx: { fxUsdToMzn: number; fxEurToMzn: number; fxZarToMzn: number }
): string {
  let converted = amountMzn;
  let symbol = 'MZN ';
  let decimals = 2;

  if (currency === 'USD') {
    converted = amountMzn / fx.fxUsdToMzn;
    symbol = '$';
  } else if (currency === 'EUR') {
    converted = amountMzn / fx.fxEurToMzn;
    symbol = '€';
  } else if (currency === 'ZAR') {
    converted = amountMzn / fx.fxZarToMzn;
    symbol = 'R ';
  } else {
    decimals = amountMzn >= 1000 ? 0 : 2;
  }

  return `${symbol}${converted.toLocaleString('pt-PT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
