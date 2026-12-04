import React, { useState, useEffect, useCallback } from 'react';
import type { UserRole } from '../types';

interface LoginScreenProps {
  storeName: string;
  city: string;
  role: UserRole;
  phone: string;
  isOnline: boolean;
  openingCash: number;
  frequentProductNames: string[];
  onSetRole: (role: UserRole) => void;
  onSetPhone: (phone: string) => void;
  onToggleOnline: () => void;
  onLoginSuccess: () => void;
  onCompleteOnboarding: (payload: {
    storeName: string;
    frequentProducts: string[];
    openingCash: number;
  }) => void;
}

const ONBOARDING_OPTIONS = ['Pan', 'Gaseosa', 'Arroz 1kg', 'Leche', 'Menú', 'Huevos'];

export const LoginScreen: React.FC<LoginScreenProps> = ({
  storeName,
  city,
  role,
  phone,
  isOnline,
  openingCash,
  frequentProductNames,
  onSetRole,
  onSetPhone,
  onToggleOnline,
  onLoginSuccess,
  onCompleteOnboarding,
}) => {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Onboarding modal state
  const [obOpen, setObOpen] = useState(false);
  const [obStep, setObStep] = useState<1 | 2>(1);
  const [obStoreName, setObStoreName] = useState(storeName);
  const [obSelectedProds, setObSelectedProds] = useState<string[]>(frequentProductNames);
  const [obOpeningCash, setObOpeningCash] = useState(openingCash.toFixed(2));

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 4) return;
      setPinError(false);
      const next = pin + digit;
      setPin(next);
      if (next.length === 4) {
        if (next === '1234') {
          setTimeout(() => {
            onLoginSuccess();
          }, 120);
        } else {
          setPinError(true);
          setTimeout(() => {
            setPin('');
          }, 600);
        }
      }
    },
    [pin, onLoginSuccess]
  );

  const handleBackspace = useCallback(() => {
    setPinError(false);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setPinError(false);
    setPin('');
  }, []);

  // Keyboard support for PIN entry when modal is closed
  useEffect(() => {
    if (obOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [obOpen, handleDigit, handleBackspace, handleClear]);

  const toggleObProduct = (prod: string) => {
    setObSelectedProds((prev) =>
      prev.includes(prod) ? prev.filter((p) => p !== prod) : [...prev, prod]
    );
  };

  const handleFinishOnboarding = () => {
    const val = parseFloat(obOpeningCash);
    onCompleteOnboarding({
      storeName: obStoreName,
      frequentProducts: obSelectedProds,
      openingCash: Number.isFinite(val) ? val : 50.0,
    });
    setObOpen(false);
  };

  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background flex flex-col justify-between px-page-margin py-gutter-lg">
      <div className="w-full max-w-[390px] lg:max-w-4xl mx-auto flex-1 flex flex-col justify-between gap-gutter-lg">
        {/* Top Status Bar */}
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                storefront
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface leading-tight">
                EmprendeX
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                {storeName} · {city}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleOnline}
            className={`min-h-9 px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs transition-colors duration-state-change ${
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
        </header>

        {/* Main Content: 1-col mobile, balanced 2-col desktop */}
        <main className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Desktop Context Column */}
          <section className="hidden lg:flex lg:col-span-6 flex-col gap-5 pr-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-primary">
                Sistema POS y Cuadre de Caja
              </span>
              <h2 className="font-display text-display-lg text-light-on-surface text-balance">
                Controla tus ventas, Yape y Plin en segundos
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md leading-relaxed">
                Registra cobros en mostrador, valida comprobantes digitales al instante y cuadra tu
                efectivo al final del turno sin cuadernos ni enredos.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-md">
              <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Saldo inicial base
                </span>
                <span className="font-headline text-headline-md text-light-primary tabular-nums">
                  S/ {openingCash.toFixed(2)}
                </span>
              </div>
              <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  PIN de demostración
                </span>
                <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                  1234
                </span>
              </div>
            </div>
          </section>

          {/* Main Auth Card */}
          <section className="lg:col-span-6 w-full max-w-[390px] mx-auto rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Cambio de turno
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Elige tu perfil e ingresa tu PIN de 4 dígitos para abrir caja.
              </p>
            </div>

            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-gutter-sm" role="radiogroup" aria-label="Selector de rol">
              {(['Dueño', 'Cajero'] as UserRole[]).map((r) => {
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSetRole(r)}
                    className={`min-h-[52px] rounded-md border px-gutter-md py-gutter-sm flex items-center justify-center gap-gutter-xs font-label text-label-lg transition-colors duration-state-change ${
                      selected
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {r === 'Dueño' ? 'shield_person' : 'point_of_sale'}
                    </span>
                    <span>{r}</span>
                  </button>
                );
              })}
            </div>

            {/* Phone Input */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="phone-input"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Número de celular
              </label>
              <div className="flex items-center gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md min-h-[48px] focus-within:border-light-primary">
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  +51
                </span>
                <input
                  id="phone-input"
                  type="tel"
                  value={phone}
                  onChange={(e) => onSetPhone(e.target.value)}
                  className="w-full bg-transparent border-0 p-0 font-mono text-title-md text-light-on-surface tabular-nums focus:outline-none focus:ring-0"
                  aria-label="Número de celular"
                />
              </div>
            </div>

            {/* PIN Display */}
            <div className="flex flex-col gap-gutter-xs items-center py-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                PIN de acceso (4 dígitos)
              </span>
              <div className="flex items-center justify-center gap-gutter-md py-gutter-xs" aria-live="polite">
                {[0, 1, 2, 3].map((idx) => {
                  const filled = idx < pin.length;
                  return (
                    <span
                      key={idx}
                      className={`w-4 h-4 rounded-full border-2 transition-colors duration-state-change ${
                        filled
                          ? 'bg-light-primary border-light-primary'
                          : 'bg-transparent border-light-outline'
                      }`}
                    />
                  );
                })}
              </div>
              {pinError && (
                <p className="font-label text-label-sm text-light-error" role="alert">
                  PIN incorrecto. Usa 1234 para la demo.
                </p>
              )}
            </div>

            {/* Numeric PIN Keypad */}
            <div className="grid grid-cols-3 gap-gutter-sm">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="min-h-[52px] rounded-md bg-light-surface-container-low border border-light-outline-variant font-headline text-headline-md text-light-on-surface tabular-nums hover:bg-light-surface-container active:scale-95 transition-transform duration-state-change"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="min-h-[52px] rounded-md bg-light-surface-container text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="min-h-[52px] rounded-md bg-light-surface-container-low border border-light-outline-variant font-headline text-headline-md text-light-on-surface tabular-nums hover:bg-light-surface-container active:scale-95 transition-transform duration-state-change"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Borrar dígito"
                className="min-h-[52px] rounded-md bg-light-surface-container text-light-on-surface inline-flex items-center justify-center hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  backspace
                </span>
              </button>
            </div>

            {/* Quick Demo Login Button */}
            <button
              type="button"
              onClick={onLoginSuccess}
              className="min-h-12 w-full px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change hover:bg-light-primary-container active:scale-95"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                bolt
              </span>
              <span>Acceso rápido demo: PIN 1234</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setObStep(1);
                setObStoreName(storeName);
                setObSelectedProds(frequentProductNames);
                setObOpeningCash(openingCash.toFixed(2));
                setObOpen(true);
              }}
              className="min-h-11 w-full px-gutter-md rounded-md bg-light-surface-container border border-light-outline-variant text-light-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                lock_open
              </span>
              <span>Abrir Caja / Primer Uso (S/ {openingCash.toFixed(2)})</span>
            </button>
          </section>
        </main>

        {/* Footer */}
        <footer className="text-center">
          <p className="font-body text-label-sm text-light-on-surface-variant">
            Turno tarde · Caja N° 1 · Datos locales cifrados
          </p>
        </footer>
      </div>

      {/* Onboarding & Opening Cash Modal (2 Steps) */}
      {obOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ob-title"
        >
          <div className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-primary">
                  Paso {obStep} de 2
                </span>
                <h2 id="ob-title" className="font-headline text-headline-md text-light-on-surface">
                  {obStep === 1 ? 'Configura tu bodega' : 'Saldo inicial en caja'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setObOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center hover:bg-light-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {obStep === 1 ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="ob-store-name"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Nombre de la bodega
                  </label>
                  <input
                    id="ob-store-name"
                    type="text"
                    value={obStoreName}
                    onChange={(e) => setObStoreName(e.target.value)}
                    className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Productos frecuentes (elige 4 a 6)
                  </span>
                  <div className="flex flex-wrap gap-gutter-xs">
                    {ONBOARDING_OPTIONS.map((prod) => {
                      const active = obSelectedProds.includes(prod);
                      return (
                        <button
                          key={prod}
                          type="button"
                          onClick={() => toggleObProduct(prod)}
                          className={`min-h-9 px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm border transition-colors ${
                            active
                              ? 'bg-light-secondary-container text-light-primary border-light-primary'
                              : 'bg-light-surface-container text-light-on-surface border-light-outline-variant'
                          }`}
                        >
                          {prod}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setObStep(2)}
                  className="min-h-12 w-full rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  Siguiente: Saldo Inicial
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="ob-opening-cash"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Saldo Inicial en Efectivo (sencillo para vueltos)
                  </label>
                  <input
                    id="ob-opening-cash"
                    type="number"
                    step="0.50"
                    value={obOpeningCash}
                    onChange={(e) => setObOpeningCash(e.target.value)}
                    className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-md font-display text-display-lg-mobile text-light-primary tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setObStep(1)}
                    className="min-h-12 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg"
                  >
                    Atrás
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishOnboarding}
                    className="min-h-12 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                  >
                    Abrir Caja Hoy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
