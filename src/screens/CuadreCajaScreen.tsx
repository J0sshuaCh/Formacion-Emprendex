import React, { useState, useEffect, useMemo } from 'react';
import type { AppScreen, CuadreRecord, CuadreStatus } from '../types';
import { formatPEN } from '../utils/format';

interface CuadreCajaScreenProps {
  openingCash: number;
  efectivo: number;
  expenses: number;
  expectedCash: number;
  digitalTotal: number;
  lastCuadre: CuadreRecord | null;
  onSaveCuadre: (countedCash: number, tolerance: number, expectedCash: number) => CuadreRecord;
  onNavigate: (screen: AppScreen) => void;
}

export const CuadreCajaScreen: React.FC<CuadreCajaScreenProps> = ({
  openingCash,
  efectivo,
  expenses,
  expectedCash,
  digitalTotal,
  lastCuadre,
  onSaveCuadre,
  onNavigate,
}) => {
  const [countedStr, setCountedStr] = useState(
    lastCuadre ? lastCuadre.countedCash.toFixed(2) : expectedCash.toFixed(2)
  );
  const [toleranceStr, setToleranceStr] = useState(
    lastCuadre ? lastCuadre.tolerance.toFixed(2) : '2.00'
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!lastCuadre) {
      setCountedStr(expectedCash.toFixed(2));
    }
  }, [expectedCash, lastCuadre]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const evaluation = useMemo(() => {
    const counted = parseFloat(countedStr) || 0;
    const tolerance = Math.max(0, parseFloat(toleranceStr) || 0);
    const diff = Math.round((counted - expectedCash) * 100) / 100;
    const absDiff = Math.abs(diff);

    let status: CuadreStatus = 'CUADRADO';
    if (absDiff < 0.01) status = 'CUADRADO';
    else if (absDiff <= tolerance) status = 'EN TOLERANCIA';
    else if (diff > 0) status = 'SOBRANTE';
    else status = 'FALTANTE';

    return { counted, tolerance, diff, absDiff, status };
  }, [countedStr, toleranceStr, expectedCash]);

  const handleCalculate = () => {
    const counted = parseFloat(countedStr) || 0;
    const tolerance = Math.max(0, parseFloat(toleranceStr) || 0);
    const saved = onSaveCuadre(counted, tolerance, expectedCash);
    setToastMsg(`Cuadre guardado: ${saved.status}`);
  };

  const handlePreset = (targetValue: number) => {
    const formatted = Math.max(0, targetValue).toFixed(2);
    setCountedStr(formatted);
    const tolerance = Math.max(0, parseFloat(toleranceStr) || 0);
    onSaveCuadre(Math.max(0, targetValue), tolerance, expectedCash);
  };

  const getResultStyle = (status: CuadreStatus) => {
    switch (status) {
      case 'CUADRADO':
        return {
          card: 'bg-success-container border-success',
          text: 'text-on-success-container',
          icon: 'check_circle',
          sub: 'Caja exacta al cierre',
          diffText: 'S/ 0.00',
        };
      case 'EN TOLERANCIA':
        return {
          card: 'bg-success-container border-success',
          text: 'text-on-success-container',
          icon: 'check_circle',
          sub: `Dentro de ±S/ ${evaluation.tolerance.toFixed(2)}`,
          diffText: `${evaluation.diff > 0 ? '+S/ ' : '-S/ '}${evaluation.absDiff.toFixed(2)}`,
        };
      case 'SOBRANTE':
        return {
          card: 'bg-warning-container border-warning',
          text: 'text-on-warning-container',
          icon: 'trending_up',
          sub: `Supera tolerancia de ±S/ ${evaluation.tolerance.toFixed(2)}`,
          diffText: `+S/ ${evaluation.diff.toFixed(2)}`,
        };
      case 'FALTANTE':
        return {
          card: 'bg-light-error-container border-light-error',
          text: 'text-light-on-error-container',
          icon: 'error',
          sub: `Supera tolerancia de ±S/ ${evaluation.tolerance.toFixed(2)}`,
          diffText: `-S/ ${evaluation.absDiff.toFixed(2)}`,
        };
    }
  };

  const resultUI = getResultStyle(evaluation.status);
  const showDiscrepancyHelp =
    evaluation.status === 'SOBRANTE' || evaluation.status === 'FALTANTE';

  return (
    <div className="flex flex-col gap-gutter-md">
      <h1 className="lg:hidden font-headline text-headline-md text-light-on-surface">
        Cuadre Automático de Caja
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        {/* Left Column: Expected Cash Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <section className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                (+) Saldo Inicial en Caja
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {formatPEN(openingCash)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                (+) Ventas en Efectivo
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {formatPEN(efectivo)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                (-) Gastos de Caja Chica
              </span>
              <span className="font-title text-title-md text-light-error tabular-nums">
                -{formatPEN(expenses)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-light-outline-variant pt-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                (=) Efectivo esperado
              </span>
              <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                {formatPEN(expectedCash)}
              </span>
            </div>
            <div className="rounded-md bg-light-surface-container-low p-gutter-sm flex items-center justify-between gap-gutter-xs mt-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant inline-flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  info
                </span>
                <span>Yape y Plin (verificado)</span>
              </span>
              <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                {formatPEN(digitalTotal)}
              </span>
            </div>
          </section>

          <button
            type="button"
            onClick={() => onNavigate('mas')}
            className="hidden lg:inline-flex min-h-12 w-full rounded-md bg-light-surface border border-light-outline-variant text-light-primary font-label text-label-lg items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              summarize
            </span>
            <span>Generar Reporte de Cierre</span>
          </button>
        </div>

        {/* Right Column: Physical Cash Input, Result Card, Recommendations */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Physical Cash Input & Tolerance */}
          <section className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
              <label htmlFor="counted-cash" className="font-title text-title-md text-light-on-surface">
                Efectivo contado (S/)
              </label>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums inline-flex items-center gap-1">
                Tolerancia: ±S/{' '}
                <input
                  id="tolerance-input"
                  type="number"
                  step="0.50"
                  min="0"
                  value={toleranceStr}
                  onChange={(e) => setToleranceStr(e.target.value)}
                  aria-label="Margen de tolerancia"
                  className="w-14 rounded-sm border border-light-outline-variant bg-light-surface-container-low px-1 py-0.5 text-center font-mono text-label-sm tabular-nums focus:border-light-primary focus:outline-none"
                />
              </span>
            </div>

            <input
              id="counted-cash"
              type="number"
              step="0.10"
              value={countedStr}
              onChange={(e) => setCountedStr(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-md font-display text-display-lg-mobile text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => handlePreset(expectedCash)}
                className="min-h-9 px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums hover:bg-light-surface-container-high"
              >
                Exacto
              </button>
              <button
                type="button"
                onClick={() => handlePreset(expectedCash + 1.5)}
                className="min-h-9 px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums hover:bg-light-surface-container-high"
              >
                Tolerancia
              </button>
              <button
                type="button"
                onClick={() => handlePreset(expectedCash + 15)}
                className="min-h-9 px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums hover:bg-light-surface-container-high"
              >
                Sobrante
              </button>
              <button
                type="button"
                onClick={() => handlePreset(expectedCash - 25)}
                className="min-h-9 px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums hover:bg-light-surface-container-high"
              >
                Faltante
              </button>
            </div>

            <button
              type="button"
              onClick={handleCalculate}
              className="min-h-12 w-full rounded-md bg-light-primary text-light-on-primary font-label text-label-lg mt-gutter-xs hover:bg-light-primary-container active:scale-95 transition-all duration-state-change"
            >
              Realizar Cuadre de Caja
            </button>
          </section>

          {/* Result Card */}
          <section
            className={`rounded-lg border p-gutter-lg flex items-center justify-between gap-gutter-md ${resultUI.card}`}
            aria-live="polite"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className={`material-symbols-outlined text-headline-lg ${resultUI.text}`} aria-hidden="true">
                {resultUI.icon}
              </span>
              <div className="flex flex-col">
                <span className={`font-headline text-headline-md ${resultUI.text}`}>
                  {evaluation.status}
                </span>
                <span className={`font-body text-body-md ${resultUI.text}`}>
                  {resultUI.sub}
                </span>
              </div>
            </div>
            <span className={`font-headline text-headline-md tabular-nums shrink-0 ${resultUI.text}`}>
              {resultUI.diffText}
            </span>
          </section>

          {/* Discrepancy Recommendations */}
          {showDiscrepancyHelp && (
            <section className="rounded-lg bg-light-error-container border border-light-error p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-light-error" aria-hidden="true">
                  checklist
                </span>
                <h2 className="font-title text-title-md text-light-on-error-container">
                  Qué revisar antes de cerrar
                </h2>
              </div>
              <ol className="font-body text-body-md text-light-on-error-container flex flex-col gap-gutter-xs list-decimal pl-4">
                <li>Verifica si retiraste efectivo para gastos de Caja Chica sin registrar.</li>
                <li>Revisa los últimos cobros en Yape/Plin por si alguno se registró como Efectivo.</li>
                <li>Revisa vueltos recientes de billetes grandes.</li>
              </ol>
            </section>
          )}

          {/* Mobile Generate Closing Report CTA */}
          <button
            type="button"
            onClick={() => onNavigate('mas')}
            className="lg:hidden min-h-12 w-full rounded-md bg-light-surface border border-light-outline-variant text-light-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              summarize
            </span>
            <span>Generar Reporte de Cierre</span>
          </button>
        </div>
      </div>

      {/* Toast */}
      {toastMsg && (
        <div
          className="fixed bottom-[84px] lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[358px] max-w-[calc(100vw-32px)] rounded-md bg-light-on-surface text-light-surface px-gutter-lg py-gutter-md flex items-center gap-gutter-sm shadow-lg"
          role="status"
        >
          <span className="material-symbols-outlined text-success" aria-hidden="true">
            check_circle
          </span>
          <span className="font-label text-label-lg">{toastMsg}</span>
        </div>
      )}
    </div>
  );
};
