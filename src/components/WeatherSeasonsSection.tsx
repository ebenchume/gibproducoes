import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  CloudRain,
  Droplets,
  Info,
  Sun,
  Wind,
} from 'lucide-react';
import { CASHEW_SEASONS, XITSWA_ALERTS } from '../data/defaults';
import { TRANSLATIONS } from '../data/translations';
import { FarmerAlert, Language, WeatherForecast } from '../types';

interface WeatherSeasonsSectionProps {
  lang: Language;
  alerts: FarmerAlert[];
}

function getFallbackForecast(): WeatherForecast {
  const days = ['Hoje', 'Amanhã', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  return {
    currentTemp: 29.4,
    humidity: 64,
    windSpeed: 14.2,
    precipitation: 0,
    weatherCode: 1,
    isLive: false,
    daily: days.map((d, i) => ({
      date: d,
      tempMax: 30 + (i % 3),
      tempMin: 21 + (i % 2),
      rainMm: i === 2 || i === 5 ? 4.2 : 0,
      rainProb: i === 2 || i === 5 ? 55 : 15,
      weatherCode: i === 2 || i === 5 ? 61 : 1,
    })),
  };
}

export function WeatherSeasonsSection({ lang, alerts }: WeatherSeasonsSectionProps) {
  const t = TRANSLATIONS[lang].weather;
  const [weather, setWeather] = useState<WeatherForecast>(getFallbackForecast);
  const [zoneFilter, setZoneFilter] = useState<string>('all');

  useEffect(() => {
    let active = true;
    async function loadWeather() {
      try {
        const url =
          'https://api.open-meteo.com/v1/forecast?latitude=-23.0833&longitude=34.3833&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Africa%2FMaputo';
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !data?.current || !data?.daily) return;

        const daily = (data.daily.time || []).slice(0, 7).map((iso: string, idx: number) => {
          const dt = new Date(`${iso}T12:00:00`);
          const label = dt.toLocaleDateString(
            lang === 'en' ? 'en-GB' : lang === 'fr' ? 'fr-FR' : 'pt-PT',
            { weekday: 'short', day: '2-digit' }
          );
          return {
            date: label,
            tempMax: Math.round(data.daily.temperature_2m_max?.[idx] ?? 30),
            tempMin: Math.round(data.daily.temperature_2m_min?.[idx] ?? 21),
            rainMm: Number((data.daily.precipitation_sum?.[idx] ?? 0).toFixed(1)),
            rainProb: Math.round(data.daily.precipitation_probability_max?.[idx] ?? 10),
            weatherCode: Number(data.daily.weather_code?.[idx] ?? 1),
          };
        });

        setWeather({
          currentTemp: Number((data.current.temperature_2m ?? 29).toFixed(1)),
          humidity: Math.round(data.current.relative_humidity_2m ?? 65),
          windSpeed: Number((data.current.wind_speed_10m ?? 12).toFixed(1)),
          precipitation: Number((data.current.precipitation ?? 0).toFixed(1)),
          weatherCode: Number(data.current.weather_code ?? 1),
          isLive: true,
          daily,
        });
      } catch {
        // Keep coastal Massinga meteorological baseline if offline
      }
    }
    void loadWeather();
    return () => {
      active = false;
    };
  }, [lang]);

  const dryingAssessment = useMemo(() => {
    if (weather.precipitation > 1 || weather.humidity > 78) {
      return {
        label: t.dryingPoor,
        tone: 'text-red-800 bg-red-50 border-red-200',
        icon: CloudRain,
      };
    }
    if (weather.humidity > 68) {
      return {
        label: t.dryingModerate,
        tone: 'text-amber-800 bg-amber-50 border-amber-200',
        icon: Sun,
      };
    }
    return {
      label: t.dryingGood,
      tone: 'text-[#14532D] bg-emerald-50 border-emerald-200',
      icon: Sun,
    };
  }, [weather, t]);

  const zones = useMemo(() => {
    const uniq = Array.from(new Set(alerts.filter((a) => a.active).map((a) => a.zone)));
    return ['all', ...uniq];
  }, [alerts]);

  const visibleAlerts = useMemo(() => {
    const activeList = alerts.filter((a) => a.active);
    if (zoneFilter === 'all') return activeList;
    return activeList.filter((a) => a.zone === zoneFilter);
  }, [alerts, zoneFilter]);

  const DryingIcon = dryingAssessment.icon;

  return (
    <section id="weather" className="py-20 border-t border-stone-200 bg-[#FAFAF7]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#14532D] tracking-wide mb-2">
            Estação Funhalouro · 23.08°S 34.38°E · {weather.isLive ? 'Open-Meteo Live' : 'Referência Sazonal'}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
            {t.heading}
          </h2>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">{t.subheading}</p>
        </div>

        {/* Meteorology + 7-Day Forecast Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-stretch">
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs text-stone-500">Distrito de Funhalouro · Agora</span>
                  <div className="font-display text-5xl font-semibold text-stone-900 font-mono tabular-nums mt-1">
                    {weather.currentTemp}°C
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                  {weather.precipitation > 0.5 ? (
                    <CloudRain className="w-6 h-6 text-sky-700" />
                  ) : (
                    <Sun className="w-6 h-6 text-[#B45309]" />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 py-4 border-y border-stone-200 mb-5">
                <div>
                  <div className="text-xs text-stone-500 flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>{t.humidity}</span>
                  </div>
                  <div className="font-mono tabular-nums text-base font-semibold text-stone-900 mt-1">
                    {weather.humidity}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-stone-500 flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5" />
                    <span>{t.wind}</span>
                  </div>
                  <div className="font-mono tabular-nums text-base font-semibold text-stone-900 mt-1">
                    {weather.windSpeed} km/h
                  </div>
                </div>
                <div>
                  <div className="text-xs text-stone-500 flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5" />
                    <span>{t.rain}</span>
                  </div>
                  <div className="font-mono tabular-nums text-base font-semibold text-stone-900 mt-1">
                    {weather.precipitation} mm
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-stone-500 mb-2">{t.dryingIndex}</div>
              <div
                className={`px-4 py-3 rounded-lg border flex items-center gap-3 text-sm font-medium ${dryingAssessment.tone}`}
              >
                <DryingIcon className="w-4 h-4 shrink-0" />
                <span>{dryingAssessment.label}</span>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-semibold text-stone-900">
                {t.forecast7d}
              </h3>
              <span className="text-xs text-stone-500">Planeamento de Colheita e Secagem</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              {weather.daily.map((day) => {
                const rainy = day.rainMm >= 2 || day.rainProb >= 50;
                return (
                  <div
                    key={day.date}
                    className="p-3 rounded-lg border border-stone-200 bg-[#FAFAF7] flex flex-col items-center text-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-stone-700 capitalize">{day.date}</span>
                    {rainy ? (
                      <CloudRain className="w-5 h-5 text-sky-700 my-1" />
                    ) : (
                      <Sun className="w-5 h-5 text-[#B45309] my-1" />
                    )}
                    <div className="font-mono tabular-nums text-xs">
                      <span className="font-semibold text-stone-900">{day.tempMax}°</span>
                      <span className="text-stone-400 mx-1">/</span>
                      <span className="text-stone-500">{day.tempMin}°</span>
                    </div>
                    <div className="font-mono tabular-nums text-[11px] text-stone-600">
                      {day.rainMm} mm · {day.rainProb}%
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200 text-xs text-stone-600 flex flex-wrap items-center justify-between gap-2">
              <span>Recomendação: secar castanha em camadas finas (&le; 5 cm) com sol direto.</span>
              <span className="font-mono text-stone-500">Alvo KOR: Humidade &lt; 8.0%</span>
            </div>
          </div>
        </div>

        {/* Cashew Production Seasons */}
        <div className="mb-14">
          <div className="flex items-center gap-2.5 mb-6">
            <CalendarDays className="w-5 h-5 text-[#14532D]" />
            <h3 className="font-display text-2xl font-semibold text-stone-900">
              {t.seasonsHeading}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {CASHEW_SEASONS.map((s) => {
              const isPeak = s.status === 'peak' || s.status === 'harvest';
              return (
                <div
                  key={s.id}
                  className={`p-5 rounded-xl border flex flex-col justify-between ${
                    isPeak
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-white text-stone-900 border-stone-200'
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs font-mono font-medium mb-2 ${
                        isPeak ? 'text-amber-300' : 'text-[#B45309]'
                      }`}
                    >
                      {lang === 'en'
                        ? s.monthsEn
                        : lang === 'fr'
                        ? s.monthsFr
                        : lang === 'tsw'
                        ? s.monthsTsw
                        : s.monthsPt}
                    </div>
                    <h4 className="font-display text-base font-semibold mb-2">
                      {lang === 'en'
                        ? s.phaseEn
                        : lang === 'fr'
                        ? s.phaseFr
                        : lang === 'tsw'
                        ? s.phaseTsw
                        : s.phasePt}
                    </h4>
                    <p
                      className={`text-xs leading-relaxed ${
                        isPeak ? 'text-emerald-100' : 'text-stone-600'
                      }`}
                    >
                      {lang === 'en'
                        ? s.detailEn
                        : lang === 'fr'
                        ? s.detailFr
                        : lang === 'tsw'
                        ? s.detailTsw
                        : s.detailPt}
                    </p>
                  </div>
                  <div
                    className={`mt-4 pt-3 border-t text-[11px] font-mono ${
                      isPeak ? 'border-emerald-700 text-emerald-200' : 'border-stone-200 text-stone-500'
                    }`}
                  >
                    HR Ideal: {s.humidityIdeal}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Farmer Alerts Feed */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2.5">
              <Bell className="w-5 h-5 text-[#B45309]" />
              <h3 className="font-display text-2xl font-semibold text-stone-900">
                {t.alertsHeading}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
              {zones.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    zoneFilter === z
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {z === 'all' ? t.allZones : z}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleAlerts.map((alert) => {
              const sevConfig =
                alert.severity === 'urgent'
                  ? {
                      label: 'Urgente',
                      box: 'border-red-200 bg-red-50/60',
                      badge: 'text-red-800',
                      Icon: AlertTriangle,
                    }
                  : alert.severity === 'warning'
                  ? {
                      label: 'Aviso',
                      box: 'border-amber-200 bg-amber-50/60',
                      badge: 'text-amber-800',
                      Icon: AlertTriangle,
                    }
                  : {
                      label: 'Informação',
                      box: 'border-stone-200 bg-white',
                      badge: 'text-[#14532D]',
                      Icon: Info,
                    };
              const SevIcon = sevConfig.Icon;

              return (
                <article
                  key={alert.id}
                  className={`border rounded-xl p-6 flex flex-col justify-between ${sevConfig.box}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-3">
                      <span className={`inline-flex items-center gap-1.5 font-semibold ${sevConfig.badge}`}>
                        <SevIcon className="w-3.5 h-3.5" />
                        <span>{sevConfig.label}</span>
                      </span>
                      <span className="text-stone-500">{alert.seasonPhase}</span>
                    </div>
                    <h4 className="font-display text-lg font-semibold text-stone-900 mb-2">
                      {lang === 'en'
                        ? alert.titleEn
                        : lang === 'fr'
                        ? alert.titleFr
                        : lang === 'tsw'
                        ? XITSWA_ALERTS[alert.id]?.title ?? alert.titlePt
                        : alert.titlePt}
                    </h4>
                    <p className="text-sm text-stone-700 leading-relaxed mb-4">
                      {lang === 'en'
                        ? alert.bodyEn
                        : lang === 'fr'
                        ? alert.bodyFr
                        : lang === 'tsw'
                        ? XITSWA_ALERTS[alert.id]?.body ?? alert.bodyPt
                        : alert.bodyPt}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-stone-200/80 text-xs text-stone-500">
                    Zona: {alert.zone}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
