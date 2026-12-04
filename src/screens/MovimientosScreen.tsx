import React, { useState } from 'react';
import type { HourlyBucket, PaymentMethod, TopProductStat, Transaction } from '../types';
import { formatPEN } from '../utils/format';

interface MovimientosScreenProps {
  totalSales: number;
  totalOps: number;
  efectivo: number;
  yape: number;
  plin: number;
  otros: number;
  expenses: number;
  profit: number;
  estimatedMarginPct: number;
  topProducts: TopProductStat[];
  hourlySales: HourlyBucket[];
  transactions: Transaction[];
  duplicateBannerDismissed: boolean;
  onDismissDuplicateBanner: () => void;
  onVoidTransaction: (id: string) => void;
}

type TxFilter = 'Todos' | 'Digital' | 'Efectivo' | 'Gastos';

export const MovimientosScreen: React.FC<MovimientosScreenProps> = ({
  totalSales,
  totalOps,
  efectivo,
  yape,
  plin,
  expenses,
  profit,
  estimatedMarginPct,
  topProducts,
  hourlySales,
  transactions,
  duplicateBannerDismissed,
  onDismissDuplicateBanner,
  onVoidTransaction,
}) => {
  const [filter, setFilter] = useState<TxFilter>('Todos');
  const [hoveredHour, setHoveredHour] = useState<string | null>(null);

  const maxHourAmount = Math.max(...hourlySales.map((h) => h.amount), 1);
  const peakBucket = hourlySales.reduce((max, b) => (b.amount > max.amount ? b : max), hourlySales[0]);

  const filteredTx = transactions.filter((tx) => {
    if (filter === 'Todos') return true;
    if (filter === 'Digital') return tx.method === 'Yape' || tx.method === 'Plin';
    if (filter === 'Efectivo') return tx.method === 'Efectivo' || tx.method === 'Otros';
    return tx.isExpense || tx.method === 'Caja Chica';
  });

  const getMethodBadgeClass = (method: PaymentMethod) => {
    switch (method) {
      case 'Yape':
        return 'bg-yape-container text-on-yape-container';
      case 'Plin':
        return 'bg-plin-container text-on-plin-container';
      case 'Efectivo':
        return 'bg-success-container text-on-success-container';
      case 'Caja Chica':
        return 'bg-light-error-container text-light-on-error-container';
      default:
        return 'bg-light-secondary-container text-light-on-secondary-container';
    }
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <h1 className="lg:hidden font-headline text-headline-md text-light-on-surface">
          Movimientos de hoy
        </h1>
        <span className="hidden lg:inline font-title text-title-md text-light-on-surface-variant">
          Resumen en tiempo real del turno
        </span>
        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
          {totalOps} ops
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        {/* Left Column: Totals, Profit, Hourly Chart */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Total Vendido Hero Card */}
          <article className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Total Vendido
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                +14% vs ayer
              </span>
            </div>
            <p className="font-display text-display-lg-mobile text-light-primary tabular-nums">
              {formatPEN(totalSales)}
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Efectivo
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {formatPEN(efectivo)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Yape
                </span>
                <span className="font-title text-title-md text-yape tabular-nums">
                  {formatPEN(yape)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Plin
                </span>
                <span className="font-title text-title-md text-on-plin-container tabular-nums">
                  {formatPEN(plin)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Gastos Caja Chica
                </span>
                <span className="font-title text-title-md text-light-error tabular-nums">
                  -{formatPEN(expenses)}
                </span>
              </div>
            </div>
          </article>

          {/* Estimated Profit Card */}
          <article className="rounded-lg bg-success-container border border-success p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-on-success-container">
                Ganancia Estimada del Día
              </span>
              <span className="font-body text-label-sm text-on-success-container">
                Margen promedio {estimatedMarginPct.toFixed(1)}% según catálogo
              </span>
            </div>
            <span className="font-headline text-headline-lg text-on-success-container tabular-nums shrink-0">
              {formatPEN(profit)}
            </span>
          </article>

          {/* Hourly Sales Bar Chart */}
          <section className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                Ventas por hora
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {hoveredHour
                  ? hoveredHour
                  : `Pico: ${String(peakBucket.hour).padStart(2, '0')}:00 - ${String(
                      peakBucket.hour + 2
                    ).padStart(2, '0')}:00`}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-gutter-sm items-end h-[116px] pt-gutter-sm">
              {hourlySales.map((bucket) => {
                const pct = Math.max(15, Math.round((bucket.amount / maxHourAmount) * 92));
                const isPeak = bucket.hour === peakBucket.hour;
                return (
                  <button
                    key={bucket.label}
                    type="button"
                    onMouseEnter={() => setHoveredHour(`${bucket.label}: ${formatPEN(bucket.amount)}`)}
                    onMouseLeave={() => setHoveredHour(null)}
                    onClick={() => setHoveredHour(`${bucket.label}: ${formatPEN(bucket.amount)}`)}
                    className="flex flex-col items-center gap-gutter-xs h-full justify-end group focus:outline-none"
                    aria-label={`Ventas a las ${bucket.label}: ${formatPEN(bucket.amount)}`}
                  >
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t-sm transition-all duration-state-change ${
                        isPeak
                          ? 'bg-light-primary'
                          : bucket.hour === 14
                          ? 'bg-light-primary-container'
                          : 'bg-light-secondary-container group-hover:bg-light-primary/60'
                      }`}
                    />
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        isPeak ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {bucket.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Top 5, Duplicate Alert, Recent Transactions */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Top 5 Best-Selling Products */}
          <section className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                Top 5 Productos de Hoy
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Unidades / Monto
              </span>
            </div>
            <div className="flex flex-col divide-y divide-light-outline-variant">
              {topProducts.slice(0, 5).map((item, idx) => (
                <div key={item.name} className="py-gutter-xs flex items-center justify-between gap-2">
                  <span className="font-label text-label-lg text-light-on-surface truncate">
                    {idx + 1}. {item.name}
                  </span>
                  <span className="font-label text-label-sm text-light-primary tabular-nums shrink-0">
                    {item.units} u. · {formatPEN(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Duplicate Alert Banner */}
          {!duplicateBannerDismissed && (
            <div
              className="rounded-md bg-warning-container border border-warning p-gutter-md flex items-start justify-between gap-gutter-sm"
              role="alert"
            >
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-warning shrink-0" aria-hidden="true">
                  warning
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-warning-container">
                    Posible duplicado detectado
                  </span>
                  <p className="font-body text-label-sm text-on-warning-container">
                    El código <span className="font-mono">OP-849190</span> (S/ 15.00) apareció dos
                    veces en los últimos 5 min.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Descartar alerta"
                onClick={onDismissDuplicateBanner}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-warning-container hover:bg-warning/10 shrink-0"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Recent Transactions List */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-title text-title-md text-light-on-surface">
                Transacciones recientes
              </h2>
              <div className="flex items-center gap-1 p-1 bg-light-surface-container rounded-lg">
                {(['Todos', 'Digital', 'Efectivo', 'Gastos'] as TxFilter[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-2.5 py-1 rounded-md font-label text-label-sm transition-colors ${
                      filter === tab
                        ? 'bg-light-surface text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {filteredTx.length === 0 ? (
                <div className="rounded-md bg-light-surface border border-light-outline-variant p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
                  No hay movimientos en esta categoría todavía.
                </div>
              ) : (
                filteredTx.map((tx) => (
                  <article
                    key={tx.id}
                    className={`rounded-md bg-light-surface border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm transition-opacity ${
                      tx.voided ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <div className="flex items-center gap-gutter-xs">
                        <span
                          className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${getMethodBadgeClass(
                            tx.method
                          )}`}
                        >
                          {tx.method}
                        </span>
                        {tx.opCode && (
                          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                            {tx.opCode}
                          </span>
                        )}
                      </div>
                      <span className="font-title text-title-md text-light-on-surface truncate">
                        {tx.description}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                        {tx.time} · {tx.role}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-gutter-xs shrink-0">
                      <span
                        className={`font-headline text-title-md tabular-nums ${
                          tx.isExpense ? 'text-light-error' : 'text-light-on-surface'
                        }`}
                      >
                        {tx.isExpense ? `-${formatPEN(tx.amount)}` : formatPEN(tx.amount)}
                      </span>
                      <button
                        type="button"
                        disabled={tx.voided}
                        onClick={() => onVoidTransaction(tx.id)}
                        className="min-h-8 px-1 font-label text-label-sm text-light-error hover:underline disabled:no-underline disabled:cursor-default"
                      >
                        {tx.voided ? 'Anulado' : 'Anular'}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
