import React, { useState, useEffect } from 'react';
import type {
  AppScreen,
  CatalogProduct,
  CuadreRecord,
  TopProductStat,
  Transaction,
} from '../types';
import { formatPEN } from '../utils/format';

interface MasReportesScreenProps {
  storeName: string;
  totalSales: number;
  totalOps: number;
  openingCash: number;
  efectivo: number;
  digitalTotal: number;
  expenses: number;
  profit: number;
  topProducts: TopProductStat[];
  lastCuadre: CuadreRecord | null;
  catalog: CatalogProduct[];
  transactions: Transaction[];
  creditConsent: boolean;
  onToggleCreditConsent: () => void;
  onUpsertProduct: (
    product: Omit<CatalogProduct, 'id' | 'icon' | 'isFrequent' | 'shortName'> & { id?: string }
  ) => void;
  onDeleteProduct: (id: string) => void;
  onOpenTutorial: () => void;
  onNavigate: (screen: AppScreen) => void;
}

const GUILD_PEERS = [
  { name: 'San Martín', status: 'Abierta', statusTone: 'text-on-success-container', sales: 'S/ 980', ocr: '62%' },
  { name: 'La Esquina', status: 'Sobrante', statusTone: 'text-on-warning-container', sales: 'S/ 1,520', ocr: '55%' },
  { name: 'Mi Barrio', status: 'Cuadrada', statusTone: 'text-on-success-container', sales: 'S/ 740', ocr: '38%' },
  { name: 'El Sol', status: 'Sin abrir', statusTone: 'text-light-error', sales: 'S/ 0', ocr: '41%' },
];

export const MasReportesScreen: React.FC<MasReportesScreenProps> = ({
  storeName,
  totalSales,
  totalOps,
  openingCash,
  efectivo,
  digitalTotal,
  expenses,
  profit,
  topProducts,
  lastCuadre,
  catalog,
  transactions,
  creditConsent,
  onToggleCreditConsent,
  onUpsertProduct,
  onDeleteProduct,
  onOpenTutorial,
  onNavigate,
}) => {
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [guildModalOpen, setGuildModalOpen] = useState(false);
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);

  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState<CatalogProduct['cat']>('Bebidas');
  const [pPrice, setPPrice] = useState('3.50');
  const [pCost, setPCost] = useState('2.30');
  const [pStock, setPStock] = useState('12');

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const cuadreStatusLabel = lastCuadre
    ? `${lastCuadre.status} (${lastCuadre.diff === 0 ? 'S/ 0.00' : formatPEN(lastCuadre.diff)})`
    : 'CUADRADO (S/ 0.00)';

  const cuadreShortLabel = lastCuadre ? lastCuadre.status : 'CUADRADO';

  const top1 = topProducts[0];
  const top2 = topProducts[1];
  const topShortLine = [
    top1 ? `${top1.name.split(' ')[0]} (${top1.units} u.)` : '',
    top2 ? `${top2.name.split(' ')[0]} (${top2.units} u.)` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const whatsappText = `*CIERRE ${storeName.toUpperCase()}*
Saldo Inicial: ${formatPEN(openingCash)}
Total: ${formatPEN(totalSales)} (${totalOps} ops)
Ganancia Est.: ${formatPEN(profit)}
Efectivo: ${formatPEN(efectivo)} | Yape/Plin: ${formatPEN(digitalTotal)}
Gastos: -${formatPEN(expenses)}
Top: ${topShortLine}
Estado: ${cuadreStatusLabel}
Hash: #EMP-9482-LIMA`;

  const triggerDownload = (filename: string, content: string, mime: string) => {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadCsv = () => {
    const header = 'Hora,Metodo,Codigo,Descripcion,Rol,Monto,Estado\n';
    const rows = transactions
      .map(
        (tx) =>
          `${tx.time},${tx.method},${tx.opCode || '-'},"${tx.description.replace(/"/g, '""')}",${
            tx.role
          },${tx.isExpense ? -tx.amount : tx.amount},${tx.voided ? 'Anulado' : 'Vigente'}`
      )
      .join('\n');
    const summary = `\n\nRESUMEN DEL DIA\nTienda,"${storeName}"\nTotal Ventas,${totalSales.toFixed(
      2
    )}\nEfectivo,${efectivo.toFixed(2)}\nYape y Plin,${digitalTotal.toFixed(
      2
    )}\nGastos Caja Chica,${expenses.toFixed(2)}\nGanancia Estimada,${profit.toFixed(2)}\n`;
    triggerDownload('reporte-emprendex-hoy.csv', header + rows + summary, 'text/csv;charset=utf-8;');
    setToastMsg('Reporte Excel/CSV descargado');
  };

  const handleExportCredit = () => {
    if (!creditConsent) {
      setToastMsg('Activa la autorización para exportar el perfil');
      return;
    }
    const report = {
      negocio: storeName,
      codigo: '#EMP-9482',
      semaforo: 'VERDE (30 días continuos verificados)',
      ingresosMensualesPromedio: 36400.0,
      ventaHoy: totalSales,
      consentimientoCajas: creditConsent,
      generadoEn: new Date().toISOString(),
    };
    triggerDownload(
      'perfil-crediticio-emprendex.json',
      JSON.stringify(report, null, 2),
      'application/json'
    );
    setToastMsg('Perfil crediticio exportado');
  };

  const handleCopyText = async (text: string, message: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Ignore clipboard permissions
    }
    setToastMsg(message);
  };

  const openAddProduct = () => {
    setEditId(undefined);
    setPName('');
    setPCat('Bebidas');
    setPPrice('3.50');
    setPCost('2.30');
    setPStock('12');
    setProdModalOpen(true);
  };

  const openEditProduct = (prod: CatalogProduct) => {
    setEditId(prod.id);
    setPName(prod.name);
    setPCat(prod.cat);
    setPPrice(prod.price.toFixed(2));
    setPCost(prod.cost.toFixed(2));
    setPStock(String(prod.stock));
    setProdModalOpen(true);
  };

  const handleSaveProduct = () => {
    onUpsertProduct({
      id: editId,
      name: pName.trim() || 'Nuevo Producto',
      cat: pCat,
      price: Math.max(0, parseFloat(pPrice) || 0),
      cost: Math.max(0, parseFloat(pCost) || 0),
      stock: Math.max(0, parseInt(pStock, 10) || 0),
    });
    setProdModalOpen(false);
    setToastMsg('Catálogo actualizado');
  };

  const digitalSharePct =
    totalSales > 0 ? Math.round((digitalTotal / totalSales) * 100) : 49;

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        {/* Left Column: Daily Report + Credit Profile */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* 1. Exportable Daily Report Card */}
          <article className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Reporte Diario
              </h1>
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                #EMP-9482
              </span>
            </div>

            <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-body text-body-md">
                <span className="text-light-on-surface-variant">
                  Total del día ({totalOps} ops)
                </span>
                <strong className="text-light-primary tabular-nums">
                  {formatPEN(totalSales)}
                </strong>
              </div>
              <div className="flex justify-between font-label text-label-sm text-light-on-surface-variant tabular-nums">
                <span>Saldo Inicial: {formatPEN(openingCash)}</span>
                <span>Ganancia Est.: {formatPEN(profit)}</span>
              </div>
              <div className="flex justify-between font-label text-label-sm text-light-on-surface-variant tabular-nums">
                <span>Efectivo: {formatPEN(efectivo)}</span>
                <span>Yape/Plin: {formatPEN(digitalTotal)}</span>
              </div>
              <div className="flex justify-between font-label text-label-sm text-on-success-container tabular-nums">
                <span className="truncate pr-2">Top: {topShortLine}</span>
                <span className="shrink-0">{cuadreShortLabel}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setWaModalOpen(true)}
                className="min-h-11 rounded-md bg-success-container text-on-success-container border border-success font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:brightness-95 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chat
                </span>
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="min-h-11 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>PDF / Excel</span>
              </button>
            </div>
          </article>

          {/* 2. Financial Credit Profile Preview + Semáforo de Crédito */}
          <article className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                Perfil Financiero Crediticio
              </h2>
              <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                MYPE
              </span>
            </div>

            {/* Semáforo de Crédito */}
            <div className="rounded-md bg-success-container border border-success p-gutter-sm flex items-center gap-gutter-sm">
              <div className="flex items-center gap-1 shrink-0" aria-label="Semáforo en verde">
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
                <span className="w-3 h-3 rounded-full bg-success" />
              </div>
              <span className="font-label text-label-sm text-on-success-container">
                Verde: 30 días continuos verificados — Listo para evaluar
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant">
              Ingresos mensuales verificados promedio:{' '}
              <strong className="text-light-on-surface tabular-nums">S/ 36,400.00</strong>
            </p>

            <label className="flex items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-sm cursor-pointer">
              <span className="font-label text-label-sm text-light-on-surface">
                Autorizo compartir con Cajas / Microfinancieras
              </span>
              <input
                type="checkbox"
                checked={creditConsent}
                onChange={onToggleCreditConsent}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary"
              />
            </label>

            <button
              type="button"
              onClick={handleExportCredit}
              className="min-h-11 w-full rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Exportar Perfil Crediticio
            </button>
          </article>
        </div>

        {/* Right Column: Catalog CRUD, Referral, Help & B2B Guild */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* 3. Catalog & Inventory CRUD (Pro) */}
          <article className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                Catálogo e Inventario (Pro)
              </h2>
              <button
                type="button"
                onClick={openAddProduct}
                className="min-h-9 px-gutter-sm py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors"
              >
                + Agregar
              </button>
            </div>

            <div className="flex flex-col divide-y divide-light-outline-variant">
              {catalog.map((p) => {
                const margin = p.price - p.cost;
                return (
                  <div
                    key={p.id}
                    className="py-gutter-sm flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <p className="font-label text-label-lg text-light-on-surface truncate">
                          {p.name}
                        </p>
                        <span className="px-1.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                          {p.cat}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-xs mt-0.5 flex-wrap">
                        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                          Gan: S/ {margin.toFixed(2)}
                        </span>
                        {p.stock <= 5 ? (
                          <span className="px-1.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm tabular-nums">
                            Stock bajo ({p.stock})
                          </span>
                        ) : (
                          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                            Stock: {p.stock}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-xs shrink-0">
                      <span className="font-title text-title-md text-light-primary tabular-nums">
                        S/ {p.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Editar ${p.name}`}
                        onClick={() => openEditProduct(p)}
                        className="w-9 h-9 rounded-md bg-light-surface-container inline-flex items-center justify-center hover:bg-light-surface-container-high"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          edit
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Eliminar ${p.name}`}
                        onClick={() => {
                          onDeleteProduct(p.id);
                          setToastMsg('Producto eliminado del catálogo');
                        }}
                        className="w-9 h-9 rounded-md bg-light-error-container text-light-on-error-container inline-flex items-center justify-center hover:brightness-95"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* 4. Referral Program */}
          <article className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                Invita a otro bodeguero
              </h2>
              <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-primary font-label text-label-sm">
                +15 días Pro
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Comparte tu código <strong className="font-mono text-light-on-surface">DONPEPE-PRO</strong>{' '}
              y gana 15 días gratis de Plan Pro por cada bodega que se sume.
            </p>
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  'Usa mi código DONPEPE-PRO en EmprendeX y recibe 15 días gratis de Plan Pro.',
                  'Enlace DONPEPE-PRO copiado para WhatsApp'
                )
              }
              className="min-h-11 w-full rounded-md bg-light-surface-container border border-light-outline-variant text-light-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                share
              </span>
              <span>Compartir invitación por WhatsApp</span>
            </button>
          </article>

          {/* 5. Support, Tutorial & B2B Guild Panel */}
          <section className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              Ayuda y Vista Gremial
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  onNavigate('vender');
                  onOpenTutorial();
                }}
                className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-left flex flex-col gap-gutter-xs hover:bg-light-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  play_circle
                </span>
                <span className="font-label text-label-sm text-light-on-surface">
                  Tutorial 1 min
                </span>
              </button>
              <button
                type="button"
                onClick={() => setGuildModalOpen(true)}
                className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-left flex flex-col gap-gutter-xs hover:bg-light-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  groups
                </span>
                <span className="font-label text-label-sm text-light-on-surface">
                  Panel de Gremio
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setToastMsg('Abriendo chat con Soporte EmprendeX')}
              className="min-h-11 w-full rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high"
            >
              <span className="material-symbols-outlined text-on-success-container" aria-hidden="true">
                support_agent
              </span>
              <span>Soporte por WhatsApp Business</span>
            </button>
          </section>
        </div>
      </div>

      {/* WhatsApp Preview Modal */}
      {waModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
        >
          <div className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <h3 id="wa-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Vista previa WhatsApp
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setWaModalOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <pre className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md font-mono text-label-sm text-light-on-surface whitespace-pre-wrap">
              {whatsappText}
            </pre>
            <button
              type="button"
              onClick={() => {
                setWaModalOpen(false);
                handleCopyText(whatsappText, 'Resumen enviado por WhatsApp');
              }}
              className="min-h-12 w-full rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Enviar mensaje ahora
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {prodModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prod-modal-title"
        >
          <div className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface p-gutter-xl flex flex-col gap-gutter-sm shadow-xl">
            <div className="flex items-center justify-between">
              <h3 id="prod-modal-title" className="font-headline text-headline-md text-light-on-surface">
                {editId ? 'Editar Producto' : 'Agregar Producto'}
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setProdModalOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <input
              type="text"
              placeholder="Nombre del producto"
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none"
            />
            <select
              value={pCat}
              onChange={(e) => setPCat(e.target.value as CatalogProduct['cat'])}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="Bebidas">Bebidas</option>
              <option value="Abarrotes">Abarrotes</option>
              <option value="Panadería">Panadería</option>
              <option value="Limpieza">Limpieza</option>
              <option value="Comida">Comida</option>
            </select>
            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <label htmlFor="p-price" className="font-label text-label-sm text-light-on-surface-variant">
                  Venta (S/)
                </label>
                <input
                  id="p-price"
                  type="number"
                  step="0.10"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-mono text-body-md tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="p-cost" className="font-label text-label-sm text-light-on-surface-variant">
                  Costo (S/)
                </label>
                <input
                  id="p-cost"
                  type="number"
                  step="0.10"
                  value={pCost}
                  onChange={(e) => setPCost(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-mono text-body-md tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="p-stock" className="font-label text-label-sm text-light-on-surface-variant">
                  Stock
                </label>
                <input
                  id="p-stock"
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-mono text-body-md tabular-nums"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveProduct}
              className="min-h-12 w-full rounded-md bg-light-primary text-light-on-primary font-label text-label-lg mt-gutter-xs hover:bg-light-primary-container"
            >
              Guardar Producto
            </button>
          </div>
        </div>
      )}

      {/* B2B Guild Panel Modal */}
      {guildModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guild-modal-title"
        >
          <div className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label text-label-sm text-light-primary">
                  Vista Demo B2B
                </span>
                <h3 id="guild-modal-title" className="font-headline text-headline-md text-light-on-surface">
                  Panel de Gremio (Lima Sur)
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setGuildModalOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                    <th className="py-gutter-xs pr-gutter-sm">Bodega</th>
                    <th className="py-gutter-xs pr-gutter-sm">Caja</th>
                    <th className="py-gutter-xs pr-gutter-sm">Ventas</th>
                    <th className="py-gutter-xs">OCR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-label text-label-sm tabular-nums">
                  <tr>
                    <td className="py-gutter-xs pr-gutter-sm">{storeName.replace(/^Bodega\s+/i, '')}</td>
                    <td className="py-gutter-xs pr-gutter-sm text-on-success-container">
                      {cuadreShortLabel === 'CUADRADO' ? 'Cuadrada' : cuadreShortLabel}
                    </td>
                    <td className="py-gutter-xs pr-gutter-sm">
                      {formatPEN(totalSales, false)}
                    </td>
                    <td className="py-gutter-xs">{digitalSharePct}%</td>
                  </tr>
                  {GUILD_PEERS.map((peer) => (
                    <tr key={peer.name}>
                      <td className="py-gutter-xs pr-gutter-sm">{peer.name}</td>
                      <td className={`py-gutter-xs pr-gutter-sm ${peer.statusTone}`}>
                        {peer.status}
                      </td>
                      <td className="py-gutter-xs pr-gutter-sm">{peer.sales}</td>
                      <td className="py-gutter-xs">{peer.ocr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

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
