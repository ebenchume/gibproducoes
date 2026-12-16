import { useState } from 'react';
import { Download, Laptop, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';
import { GibLogo } from './GibLogo';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'hero' | 'footer';
}

const LABELS: Record<
  Language,
  {
    btn: string;
    title: string;
    subtitle: string;
    installNow: string;
    androidTitle: string;
    androidSteps: string[];
    iosTitle: string;
    iosSteps: string[];
    ubuntuTitle: string;
    ubuntuSteps: string[];
    close: string;
    offline: string;
  }
> = {
  pt: {
    btn: 'Instalar App (Android / iOS / PC)',
    title: 'Instalar Aplicativo G&BM Caju',
    subtitle:
      'Execute a plataforma G&BM (Gil e Benedito Massingue) como aplicativo nativo com acesso rápido, ícone no ecrã inicial e consulta offline.',
    installNow: 'Instalar Diretamente Agora',
    androidTitle: 'Android (Chrome / Edge / Samsung Internet)',
    androidSteps: [
      'Toque em "Instalar Diretamente Agora" se disponível ou abra o menu (⋮) no Chrome.',
      'Selecione "Instalar aplicativo" ou "Adicionar ao ecrã principal".',
      'Confirme para criar o ícone G&BM na gaveta de apps e ecrã inicial.',
    ],
    iosTitle: 'iPhone & iPad (iOS Safari)',
    iosSteps: [
      'Abra esta página no navegador Safari.',
      'Toque no ícone de Partilha (quadrado com seta para cima) na barra inferior.',
      'Deslize para baixo e toque em "Adicionar ao Ecrã Principal" (Add to Home Screen).',
    ],
    ubuntuTitle: 'Ubuntu Linux, Windows & macOS (Chrome / Chromium / Edge)',
    ubuntuSteps: [
      'Clique no ícone de instalação (computador com seta) na barra de endereço do Chrome/Edge.',
      'Ou abra o menu (⋮) → "Guardar e partilhar" → "Instalar G&BM — Gil e Benedito Massingue".',
      'No Ubuntu, o app passa a aparecer no lançador de aplicações do sistema e na doca.',
    ],
    close: 'Fechar',
    offline: 'Modo Offline — Dados em cache ativos',
  },
  en: {
    btn: 'Install App (Android / iOS / PC)',
    title: 'Install G&BM Cashew App',
    subtitle:
      'Run the G&BM (Gil e Benedito Massingue) platform as an installable app with a home screen icon, standalone window, and offline cache.',
    installNow: 'Install Directly Now',
    androidTitle: 'Android (Chrome / Edge / Samsung Internet)',
    androidSteps: [
      'Tap "Install Directly Now" if available, or open the Chrome menu (⋮).',
      'Choose "Install app" or "Add to Home screen".',
      'Confirm to add the G&BM app icon to your launcher.',
    ],
    iosTitle: 'iPhone & iPad (iOS Safari)',
    iosSteps: [
      'Open this page in Safari on your iPhone or iPad.',
      'Tap the Share icon in the Safari toolbar.',
      'Scroll down and tap "Add to Home Screen".',
    ],
    ubuntuTitle: 'Ubuntu Linux, Windows & macOS (Chrome / Chromium / Edge)',
    ubuntuSteps: [
      'Click the Install icon inside the Chrome/Edge address bar.',
      'Or open Menu (⋮) → "Save and share" → "Install G&BM — Gil e Benedito Massingue".',
      'On Ubuntu, the app integrates directly into your desktop application launcher.',
    ],
    close: 'Close',
    offline: 'Offline Mode — Cached data active',
  },
  fr: {
    btn: 'Installer l’App (Android / iOS / PC)',
    title: 'Installer l’Application G&BM Cajou',
    subtitle:
      'Utilisez la plateforme G&BM (Gil e Benedito Massingue) comme application autonome avec icône sur l’écran d’accueil et mode hors ligne.',
    installNow: 'Installer Maintenant',
    androidTitle: 'Android (Chrome / Edge / Samsung Internet)',
    androidSteps: [
      'Appuyez sur "Installer Maintenant" ou ouvrez le menu Chrome (⋮).',
      'Sélectionnez "Installer l’application" ou "Ajouter à l’écran d’accueil".',
      'Confirmez pour ajouter l’icône G&BM sur votre appareil.',
    ],
    iosTitle: 'iPhone & iPad (iOS Safari)',
    iosSteps: [
      'Ouvrez cette page dans Safari.',
      'Touchez le bouton Partager dans la barre Safari.',
      'Faites défiler et touchez "Sur l’écran d’accueil".',
    ],
    ubuntuTitle: 'Ubuntu Linux, Windows & macOS (Chrome / Chromium / Edge)',
    ubuntuSteps: [
      'Cliquez sur l’icône d’installation dans la barre d’adresse Chrome/Edge.',
      'Ou Menu (⋮) → "Enregistrer et partager" → "Installer G&BM".',
      'Sur Ubuntu, l’application apparaît dans votre lanceur d’applications.',
    ],
    close: 'Fermer',
    offline: 'Mode Hors Ligne — Données en cache actives',
  },
  tsw: {
    btn: 'Veka App (Android / iOS / PC)',
    title: 'Veka Aplicativo ya G&BM Kaju',
    subtitle:
      'Tirhisa G&BM (Gil e Benedito Massingue) tanihi app ka foni kumbe khompyuta ku vona minxavo hi ku hatlisa ni loko ku nga ri na inthanete.',
    installNow: 'Veka Sweswi ka Foni',
    androidTitle: 'Android (Chrome / Edge / Samsung Internet)',
    androidSteps: [
      'Cina "Veka Sweswi ka Foni" kumbe pfula menyu (⋮) ka Chrome.',
      'Hlawula "Instalar aplicativo" kumbe "Adicionar ao ecrã principal".',
      'Pfumelela ku veka xifaniso xa G&BM ka foni ya wena.',
    ],
    iosTitle: 'iPhone & iPad (iOS Safari)',
    iosSteps: [
      'Pfula phepha leri ka Safari.',
      'Cina xifaniso xa ku Avelana (Partilha) ehansi.',
      'Hlawula "Adicionar ao Ecrã Principal" (Add to Home Screen).',
    ],
    ubuntuTitle: 'Ubuntu Linux, Windows & macOS (Chrome / Chromium / Edge)',
    ubuntuSteps: [
      'Cina xifaniso xo veka App ka ndlela ya le henhla ya Chrome/Edge.',
      'Kumbe pfula Menyu (⋮) → "Guardar e partilhar" → "Instalar G&BM".',
      'Ka Ubuntu, app yi ta huma ka menyu ya khompyuta ya wena.',
    ],
    close: 'Pfala',
    offline: 'Handle ka Inthanete — Mahungu ma hlayisiwile',
  },
};

export function PWAInstallButton({ lang, variant = 'hero' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, platform, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const copy = LABELS[lang];

  if (isInstalled) {
    return null;
  }

  async function handlePrimaryClick() {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handlePrimaryClick()}
        className={
          variant === 'footer'
            ? 'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#114223] transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 px-4 py-3.5 border border-stone-300 bg-white text-stone-800 text-sm font-medium rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4 text-[#14532D]" />
        <span>{copy.btn}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="max-w-lg w-full bg-white text-stone-900 rounded-xl border border-stone-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-stone-200 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <GibLogo className="w-12 h-12 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-stone-900">
                    {copy.title}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">{copy.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={copy.close}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {isInstallable && (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#114223]"
                >
                  <Download className="w-4 h-4" />
                  <span>{copy.installNow}</span>
                </button>
              )}

              <div
                className={`p-4 rounded-xl border ${
                  platform === 'android'
                    ? 'border-[#14532D] bg-emerald-50/40'
                    : 'border-stone-200 bg-[#FAFAF7]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 mb-2">
                  <Smartphone className="w-4 h-4 text-[#14532D]" />
                  <span>{copy.androidTitle}</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-stone-700 leading-relaxed">
                  {copy.androidSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>

              <div
                className={`p-4 rounded-xl border ${
                  platform === 'ios'
                    ? 'border-[#14532D] bg-emerald-50/40'
                    : 'border-stone-200 bg-[#FAFAF7]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 mb-2">
                  <Share className="w-4 h-4 text-[#B45309]" />
                  <span>{copy.iosTitle}</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-stone-700 leading-relaxed">
                  {copy.iosSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>

              <div
                className={`p-4 rounded-xl border ${
                  platform === 'ubuntu' || platform === 'desktop'
                    ? 'border-[#14532D] bg-emerald-50/40'
                    : 'border-stone-200 bg-[#FAFAF7]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 mb-2">
                  <Laptop className="w-4 h-4 text-[#14532D]" />
                  <span>{copy.ubuntuTitle}</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-stone-700 leading-relaxed">
                  {copy.ubuntuSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-stone-200 bg-[#FAFAF7] flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-100"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ lang }: { lang: Language }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-700 bg-amber-900 px-3.5 py-2 text-xs font-medium text-white">
      <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span>{LABELS[lang].offline}</span>
    </div>
  );
}
