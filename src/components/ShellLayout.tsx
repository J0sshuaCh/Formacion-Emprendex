import React from 'react';
import type { AppScreen, UserRole } from '../types';
import { formatPEN } from '../utils/format';

interface ShellLayoutProps {
  activeScreen: Exclude<AppScreen, 'login' | 'ocr'>;
  storeName: string;
  role: UserRole;
  isOnline: boolean;
  isProPlan: boolean;
  dayTotal: number;
  onNavigate: (screen: AppScreen) => void;
  onToggleOnline: () => void;
  onOpenTutorial?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: Exclude<AppScreen, 'login' | 'ocr'>; label: string; icon: string }> = [
  { id: 'vender', label: 'Vender', icon: 'point_of_sale' },
  { id: 'movimientos', label: 'Movimientos', icon: 'receipt_long' },
  { id: 'cuadre', label: 'Cuadre', icon: 'account_balance_wallet' },
  { id: 'mas', label: 'Más', icon: 'grid_view' },
];

const SCREEN_TITLES: Record<Exclude<AppScreen, 'login' | 'ocr'>, string> = {
  vender: 'Mostrador POS',
  movimientos: 'Movimientos de hoy',
  cuadre: 'Cuadre Automático de Caja',
  mas: 'Reportes, Catálogo y Pro',
};

export const ShellLayout: React.FC<ShellLayoutProps> = ({
  activeScreen,
  storeName,
  role,
  isOnline,
  isProPlan,
  dayTotal,
  onNavigate,
  onToggleOnline,
  onOpenTutorial,
  children,
}) => {
  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between bg-light-surface border-r border-light-outline-variant p-5 sticky top-0 h-screen">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                storefront
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md text-light-on-surface truncate">
                {storeName}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-label text-label-sm text-light-primary inline-flex items-center gap-1 hover:underline text-left w-fit"
              >
                <span>{role}</span>
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  swap_horiz
                </span>
              </button>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5" aria-label="Navegación principal escritorio">
            {NAV_ITEMS.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-11 px-3 py-2.5 rounded-md flex items-center gap-3 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-headline-md ${
                      active ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-3 mt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => onNavigate('ocr')}
                className="w-full min-h-11 px-3 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  qr_code_scanner
                </span>
                <span>Escáner OCR</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
          <div className="flex items-center justify-between text-label-sm">
            <span className="text-light-on-surface-variant">Ventas hoy</span>
            <span className="font-title text-title-md text-light-primary tabular-nums">
              {formatPEN(dayTotal)}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleOnline}
            className={`w-full min-h-10 px-3 py-1.5 rounded-full font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change ${
              isOnline
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${isOnline ? 'bg-success' : 'bg-warning'}`}
              aria-hidden="true"
            />
            <span>{isOnline ? 'En línea' : 'Modo Offline'}</span>
          </button>
          <p className="font-body text-label-sm text-light-on-surface-variant text-center">
            Turno tarde · Caja N° 1
          </p>
        </div>
      </aside>

      {/* Main Content Container */}
      <div className="flex-1 min-w-0 flex flex-col w-full max-w-[430px] lg:max-w-none mx-auto">
        {/* Mobile Top Header (Stitch Shell Parity) */}
        <header className="lg:hidden sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                storefront
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md text-light-on-surface truncate">
                {storeName}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-label text-label-sm text-light-primary inline-flex items-center gap-gutter-xs text-left"
              >
                <span>{role}</span>
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  swap_horiz
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-gutter-xs shrink-0">
            {activeScreen === 'vender' && onOpenTutorial && (
              <button
                type="button"
                onClick={onOpenTutorial}
                className="px-gutter-sm py-1.5 rounded-full bg-light-surface-container border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center gap-gutter-xs whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  help
                </span>
                <span>Tutorial 1 min</span>
              </button>
            )}

            {activeScreen === 'mas' ? (
              <span className="px-gutter-sm py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0 whitespace-nowrap">
                {isProPlan ? 'Plan Pro' : 'Plan Básico'}
              </span>
            ) : (
              <button
                type="button"
                onClick={onToggleOnline}
                className={`px-gutter-sm py-1.5 rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs shrink-0 transition-colors duration-state-change whitespace-nowrap ${
                  isOnline
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${isOnline ? 'bg-success' : 'bg-warning'}`}
                  aria-hidden="true"
                />
                <span>{isOnline ? 'En línea' : 'Modo Offline'}</span>
              </button>
            )}
          </div>
        </header>

        {/* Desktop Top Bar */}
        <header className="hidden lg:flex sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-6 py-3.5 items-center justify-between gap-8">
          <h1 className="font-headline text-headline-md text-light-on-surface whitespace-nowrap">
            {SCREEN_TITLES[activeScreen]}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            {onOpenTutorial && (
              <button
                type="button"
                onClick={onOpenTutorial}
                className="min-h-10 px-3.5 py-2 rounded-full bg-light-surface-container border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center gap-1.5 hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  help
                </span>
                <span>Tutorial 1 min</span>
              </button>
            )}
            <span className="px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm whitespace-nowrap">
              {isProPlan ? 'Plan Pro' : 'Plan Básico'}
            </span>
          </div>
        </header>

        {/* Main Scroll Area */}
        <main className="flex-1 px-page-margin lg:px-6 pt-gutter-md lg:py-6 pb-[84px] lg:pb-8 w-full max-w-6xl mx-auto">
          {children}
        </main>

        {/* Mobile Fixed Bottom Navigation Bar (4 Tabs) */}
        <nav
          className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-light-surface border-t border-light-outline-variant px-gutter-sm py-gutter-xs grid grid-cols-4 gap-gutter-xs"
          aria-label="Navegación principal"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[52px] rounded-md flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change ${
                  active
                    ? 'bg-light-secondary-container text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-headline-md ${
                    active ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
