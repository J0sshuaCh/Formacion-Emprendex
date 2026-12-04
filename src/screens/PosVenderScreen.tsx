import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { AppScreen, CatalogProduct, PaymentMethod } from '../types';
import { formatPEN } from '../utils/format';
import { playCashBeep } from '../store/useEmprendeStore';

interface PosVenderScreenProps {
  dayTotal: number;
  catalog: CatalogProduct[];
  frequentProductNames: string[];
  showTutorial: boolean;
  onCloseTutorial: () => void;
  onNavigate: (screen: AppScreen) => void;
  onRecordSale: (payload: {
    method: Exclude<PaymentMethod, 'Caja Chica'>;
    amount: number;
    description?: string;
    productName?: string;
    quantity?: number;
  }) => void;
  onRecordExpense: (description: string, amount: number) => void;
}

const TUTORIAL_STEPS = [
  {
    t: '1. Vende en menos de 3 toques',
    d: 'Digita el monto o toca un producto frecuente y presiona Efectivo, Yape o Plin para registrar al instante.',
  },
  {
    t: '2. Escanea Yape y Plin con OCR',
    d: 'Pulsa "Cobro Digital - Escanear (OCR)" para validar comprobantes en 0.8s sin guardar fotos ni duplicados.',
  },
  {
    t: '3. Cuadra tu caja al cerrar',
    d: 'Entra a la pestaña Cuadre, ingresa el efectivo contado y genera tu reporte diario para WhatsApp.',
  },
];

export const PosVenderScreen: React.FC<PosVenderScreenProps> = ({
  dayTotal,
  catalog,
  frequentProductNames,
  showTutorial,
  onCloseTutorial,
  onNavigate,
  onRecordSale,
  onRecordExpense,
}) => {
  const [inputStr, setInputStr] = useState('0');
  const [selectedUnitPrice, setSelectedUnitPrice] = useState(0);
  const [selectedQty, setSelectedQty] = useState(1);
  const [customProdName, setCustomProdName] = useState('');
  const [showProdBar, setShowProdBar] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expDesc, setExpDesc] = useState('Bolsas y hielo');
  const [expAmt, setExpAmt] = useState('15.00');
  const [tutIdx, setTutIdx] = useState(0);

  useEffect(() => {
    if (showTutorial) setTutIdx(0);
  }, [showTutorial]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const frequentChips = useMemo(() => {
    const lowerSet = new Set(frequentProductNames.map((n) => n.toLowerCase()));
    const matched = catalog.filter(
      (p) =>
        lowerSet.has(p.shortName.toLowerCase()) ||
        lowerSet.has(p.name.toLowerCase()) ||
        p.isFrequent
    );
    return matched.slice(0, 6);
  }, [catalog, frequentProductNames]);

  const handleNumPress = useCallback((ch: string) => {
    setInputStr((prev) => {
      if (ch === '.' && prev.includes('.')) return prev;
      if (prev === '0' && ch !== '.') return ch;
      if (prev.length >= 7) return prev;
      return prev + ch;
    });
  }, []);

  const handleDelete = useCallback(() => {
    setInputStr((prev) => {
      const next = prev.length > 1 ? prev.slice(0, -1) : '0';
      if (next === '0') {
        setShowProdBar(false);
        setSelectedUnitPrice(0);
        setSelectedQty(1);
      }
      return next;
    });
  }, []);

  const handleQuickAmount = (add: number) => {
    const current = parseFloat(inputStr) || 0;
    setInputStr((current + add).toFixed(2));
  };

  const handleSelectProduct = (prod: CatalogProduct) => {
    setSelectedUnitPrice(prod.price);
    setSelectedQty(1);
    setCustomProdName(prod.shortName);
    setShowProdBar(true);
    setInputStr(prod.price.toFixed(2));
  };

  const handleQtyChange = (delta: number) => {
    setSelectedQty((prev) => {
      const next = Math.max(1, prev + delta);
      if (selectedUnitPrice > 0) {
        setInputStr((selectedUnitPrice * next).toFixed(2));
      }
      return next;
    });
  };

  const handlePay = (method: Exclude<PaymentMethod, 'Caja Chica'>) => {
    const val = parseFloat(inputStr) || 0;
    if (val <= 0) {
      showToast('Ingresa un monto mayor a S/ 0.00');
      return;
    }

    onRecordSale({
      method,
      amount: val,
      productName: showProdBar ? customProdName : undefined,
      quantity: showProdBar ? selectedQty : 1,
    });

    playCashBeep();
    showToast(`Cobro ${method} S/ ${val.toFixed(2)} guardado`);

    setInputStr('0');
    setSelectedUnitPrice(0);
    setSelectedQty(1);
    setShowProdBar(false);
    setCustomProdName('');
  };

  const handleSaveExpense = () => {
    const amt = parseFloat(expAmt) || 0;
    if (amt <= 0) {
      showToast('Ingresa un monto válido para el gasto');
      return;
    }
    const cleanDesc = expDesc.trim() || 'Gasto Caja Chica';
    onRecordExpense(cleanDesc, amt);
    setExpenseOpen(false);
    showToast(`Gasto "${cleanDesc}" (S/ ${amt.toFixed(2)}) registrado`);
  };

  // Keyboard shortcuts on desktop when modals are closed
  useEffect(() => {
    if (expenseOpen || showTutorial) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (/^[0-9]$/.test(e.key) || e.key === '.') {
        e.preventDefault();
        handleNumPress(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expenseOpen, showTutorial, handleNumPress, handleDelete]);

  const numericDisplay = parseFloat(inputStr) || 0;

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Soft End-of-Day Reminder Banner */}
      <button
        type="button"
        onClick={() => onNavigate('cuadre')}
        className="w-full rounded-md bg-light-secondary-container px-gutter-md py-gutter-xs min-h-10 flex items-center justify-between gap-gutter-sm text-left hover:opacity-95 transition-opacity"
      >
        <span className="font-label text-label-sm text-light-on-secondary-container">
          Tienes ventas hoy: recuerda cuadrar caja antes de cerrar
        </span>
        <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
          chevron_right
        </span>
      </button>

      {/* Main POS Grid: 1 col mobile, 2 cols desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        {/* Left Column: Amount Display, Quick Amounts, Products, Keypad */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Amount Display Card */}
          <section className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Monto a cobrar
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                Hoy:{' '}
                <strong className="text-light-primary">{formatPEN(dayTotal)}</strong>
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-display text-display-lg-mobile text-light-on-surface tabular-nums">
                S/ {numericDisplay.toFixed(2)}
              </span>
              {showProdBar && (
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {customProdName || 'Producto'} x{selectedQty}
                </span>
              )}
            </div>

            {/* Optional Product + Quantity Stepper */}
            {showProdBar && (
              <div className="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                <input
                  type="text"
                  value={customProdName}
                  onChange={(e) => setCustomProdName(e.target.value)}
                  aria-label="Nombre del producto"
                  className="flex-1 min-w-0 rounded-sm border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    aria-label="Disminuir cantidad"
                    onClick={() => handleQtyChange(-1)}
                    className="w-9 h-9 rounded-md bg-light-surface-container border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-high"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-headline text-title-md tabular-nums">
                    {selectedQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    onClick={() => handleQtyChange(1)}
                    className="w-9 h-9 rounded-md bg-light-surface-container border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-high"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Quick Amounts */}
          <section
            className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar pb-0.5"
            aria-label="Montos rápidos"
          >
            {[1, 2, 5, 10, 20].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleQuickAmount(amt)}
                className="min-h-10 px-gutter-md rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-sm tabular-nums shrink-0 hover:bg-light-surface-container-low active:scale-95 transition-transform duration-state-change"
              >
                +S/ {amt}
              </button>
            ))}
          </section>

          {/* Frequent Products Chips */}
          <section
            className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar pb-0.5"
            aria-label="Productos frecuentes"
          >
            {frequentChips.map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => handleSelectProduct(prod)}
                className="min-h-10 px-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm inline-flex items-center gap-gutter-xs shrink-0 hover:bg-light-secondary-container/60 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  {prod.icon}
                </span>
                <span>{prod.shortName}</span>
              </button>
            ))}
          </section>

          {/* Large Numeric Keypad */}
          <section className="grid grid-cols-3 gap-gutter-sm" aria-label="Teclado numérico">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((keyVal) => (
              <button
                key={keyVal}
                type="button"
                onClick={() => handleNumPress(keyVal)}
                className="min-h-12 rounded-md bg-light-surface border border-light-outline-variant font-headline text-headline-md text-light-on-surface tabular-nums hover:bg-light-surface-container-low active:scale-95 transition-transform duration-state-change"
              >
                {keyVal}
              </button>
            ))}
            <button
              type="button"
              onClick={handleDelete}
              aria-label="Borrar"
              className="min-h-12 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                backspace
              </span>
            </button>
          </section>
        </div>

        {/* Right Column: Payment Methods, OCR CTA, Petty Cash */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* 4 Tactile Payment Method Buttons */}
          <section
            className="rounded-lg lg:bg-light-surface lg:border lg:border-light-outline-variant lg:p-gutter-lg flex flex-col gap-gutter-sm"
            aria-label="Medios de pago"
          >
            <span className="hidden lg:block font-title text-title-md text-light-on-surface">
              Registrar cobro con
            </span>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => handlePay('Efectivo')}
                className="min-h-[52px] rounded-md bg-success-container text-on-success-container border border-success font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:brightness-95 active:scale-95 transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  payments
                </span>
                <span>Efectivo</span>
              </button>

              <button
                type="button"
                onClick={() => handlePay('Yape')}
                className="min-h-[52px] rounded-md bg-yape text-on-yape font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:opacity-95 active:scale-95 transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  smartphone
                </span>
                <span>Yape</span>
              </button>

              <button
                type="button"
                onClick={() => handlePay('Plin')}
                className="min-h-[52px] rounded-md bg-plin-container text-on-plin-container border border-plin font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:brightness-95 active:scale-95 transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  qr_code_2
                </span>
                <span>Plin</span>
              </button>

              <button
                type="button"
                onClick={() => handlePay('Otros')}
                className="min-h-[52px] rounded-md bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  credit_card
                </span>
                <span>Otros</span>
              </button>
            </div>
          </section>

          {/* Primary OCR CTA + Secondary Expense Button */}
          <section className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('ocr')}
              className="min-h-[52px] w-full px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container active:scale-95 transition-all duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                qr_code_scanner
              </span>
              <span>Cobro Digital - Escanear (OCR)</span>
            </button>

            <button
              type="button"
              onClick={() => setExpenseOpen(true)}
              className="min-h-[44px] w-full px-gutter-md rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                remove_circle_outline
              </span>
              <span>+ Registrar Gasto (Caja Chica)</span>
            </button>
          </section>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          className="fixed bottom-[84px] lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[358px] max-w-[calc(100vw-32px)] rounded-md bg-light-on-surface text-light-surface px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm shadow-lg"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-success" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-lg">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {expenseOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="expense-modal-title"
        >
          <div className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="expense-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Gasto de Caja Chica
              </h2>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setExpenseOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center hover:bg-light-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="exp-desc" className="font-label text-label-sm text-light-on-surface-variant">
                Concepto
              </label>
              <input
                id="exp-desc"
                type="text"
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="exp-amt" className="font-label text-label-sm text-light-on-surface-variant">
                Monto (S/)
              </label>
              <input
                id="exp-amt"
                type="number"
                step="0.10"
                value={expAmt}
                onChange={(e) => setExpAmt(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-title-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveExpense}
              className="min-h-12 w-full rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Descontar de Caja
            </button>
          </div>
        </div>
      )}

      {/* 1-Minute Interactive Tutorial Modal (3 Steps) */}
      {showTutorial && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tut-title"
        >
          <div className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-primary font-label text-label-sm">
                Paso {tutIdx + 1} de 3
              </span>
              <button
                type="button"
                aria-label="Cerrar tutorial"
                onClick={onCloseTutorial}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center hover:bg-light-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <h2 id="tut-title" className="font-headline text-headline-md text-light-on-surface">
              {TUTORIAL_STEPS[tutIdx].t}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {TUTORIAL_STEPS[tutIdx].d}
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                disabled={tutIdx === 0}
                onClick={() => setTutIdx((i) => Math.max(0, i - 1))}
                className="min-h-11 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tutIdx < 2) setTutIdx((i) => i + 1);
                  else onCloseTutorial();
                }}
                className="min-h-11 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                {tutIdx === 2 ? 'Entendido' : 'Siguiente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
