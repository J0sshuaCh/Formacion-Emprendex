import React, { useState, useRef } from 'react';
import type { AppScreen, PaymentMethod, Transaction } from '../types';
import { playCashBeep } from '../store/useEmprendeStore';

interface OcrScannerScreenProps {
  onNavigate: (screen: AppScreen) => void;
  findOpCodeTx: (opCode: string) => Transaction | undefined;
  onConfirmScan: (payload: {
    method: Exclude<PaymentMethod, 'Caja Chica'>;
    amount: number;
    description: string;
    opCode: string;
  }) => void;
}

interface ScanResult {
  wallet: 'Yape BCP' | 'Plin Interbank';
  method: 'Yape' | 'Plin';
  amount: number;
  opCode: string;
  duplicateOf?: Transaction;
}

export const OcrScannerScreen: React.FC<OcrScannerScreenProps> = ({
  onNavigate,
  findOpCodeTx,
  onConfirmScan,
}) => {
  const [flashOn, setFlashOn] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isEditingAmount, setIsEditingAmount] = useState(false);
  const [editAmountVal, setEditAmountVal] = useState('24.50');
  const [savedNotice, setSavedNotice] = useState(false);
  const scanCounterRef = useRef(210);

  const runSimulation = (
    wallet: 'Yape BCP' | 'Plin Interbank',
    method: 'Yape' | 'Plin',
    amount: number,
    opCode: string,
    forceFraud?: boolean
  ) => {
    setProcessing(true);
    setSavedNotice(false);
    setTimeout(() => {
      setProcessing(false);
      const existing = findOpCodeTx(opCode);
      const duplicateOf = forceFraud
        ? existing || {
            id: 'dup-ref',
            method: 'Yape',
            opCode,
            description: 'Abarrotes y Gaseosa',
            amount: 24.5,
            time: '10:14 AM',
            role: 'Cajero',
          }
        : existing;

      setScanResult({
        wallet,
        method,
        amount,
        opCode,
        duplicateOf,
      });
      setEditAmountVal(amount.toFixed(2));
      setIsEditingAmount(false);
    }, 800);
  };

  const handleSimYape = () => {
    scanCounterRef.current += 1;
    runSimulation('Yape BCP', 'Yape', 24.5, `OP-849${scanCounterRef.current}`);
  };

  const handleSimPlin = () => {
    scanCounterRef.current += 1;
    runSimulation('Plin Interbank', 'Plin', 18.0, `OP-512${scanCounterRef.current}`);
  };

  const handleSimFraud = () => {
    runSimulation('Yape BCP', 'Yape', 24.5, 'OP-849201', true);
  };

  const handleToggleEditAmount = () => {
    if (!scanResult) return;
    if (!isEditingAmount) {
      setIsEditingAmount(true);
    } else {
      const parsed = parseFloat(editAmountVal);
      if (Number.isFinite(parsed) && parsed > 0) {
        setScanResult({ ...scanResult, amount: Math.round(parsed * 100) / 100 });
      }
      setIsEditingAmount(false);
    }
  };

  const handleConfirm = () => {
    if (!scanResult || scanResult.duplicateOf) return;
    const finalAmount = isEditingAmount
      ? parseFloat(editAmountVal) || scanResult.amount
      : scanResult.amount;
    playCashBeep();
    setSavedNotice(true);
    onConfirmScan({
      method: scanResult.method,
      amount: finalAmount,
      description: `Cobro ${scanResult.wallet}`,
      opCode: scanResult.opCode,
    });
    setTimeout(() => {
      setScanResult(null);
      setSavedNotice(false);
      onNavigate('movimientos');
    }, 350);
  };

  const isDuplicate = Boolean(scanResult?.duplicateOf);

  return (
    <div className="min-h-screen w-full bg-dark-background text-dark-on-background flex flex-col justify-between relative">
      <div className="w-full max-w-[420px] lg:max-w-4xl mx-auto flex-1 flex flex-col justify-between">
        {/* Top Contextual Bar */}
        <header className="px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm z-20">
          <button
            type="button"
            onClick={() => onNavigate('vender')}
            aria-label="Volver al POS"
            className="w-11 h-11 rounded-full bg-dark-surface-container text-dark-on-surface inline-flex items-center justify-center border border-dark-outline-variant hover:bg-dark-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <div className="flex flex-col items-center">
            <h1 className="font-headline text-title-md text-dark-on-surface">
              Escáner OCR Digital
            </h1>
            <span className="font-label text-label-sm text-dark-on-surface-variant">
              Yape · Plin · 30 fps
            </span>
          </div>

          <button
            type="button"
            aria-label="Linterna"
            aria-pressed={flashOn}
            onClick={() => setFlashOn((f) => !f)}
            className={`w-11 h-11 rounded-full inline-flex items-center justify-center border transition-colors ${
              flashOn
                ? 'bg-warning-container text-on-warning-container border-warning'
                : 'bg-dark-surface-container text-dark-on-surface border-dark-outline-variant hover:bg-dark-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              flashlight_on
            </span>
          </button>
        </header>

        {/* Camera Viewfinder + Simulation Controls */}
        <main className="flex-1 px-page-margin py-4 flex flex-col lg:flex-row items-center justify-center gap-gutter-lg lg:gap-10">
          {/* Viewfinder Frame */}
          <div
            className={`w-full max-w-[310px] aspect-[3/4] rounded-xl border-2 relative flex flex-col items-center justify-center p-gutter-lg overflow-hidden transition-colors ${
              flashOn
                ? 'bg-dark-surface-container border-warning/80'
                : 'bg-dark-surface-container-lowest border-dark-primary/70'
            }`}
          >
            {/* Corner Guides */}
            <div className="absolute top-3 left-3 w-7 h-7 border-t-4 border-l-4 border-plin rounded-tl-md" />
            <div className="absolute top-3 right-3 w-7 h-7 border-t-4 border-r-4 border-plin rounded-tr-md" />
            <div className="absolute bottom-3 left-3 w-7 h-7 border-b-4 border-l-4 border-plin rounded-bl-md" />
            <div className="absolute bottom-3 right-3 w-7 h-7 border-b-4 border-r-4 border-plin rounded-br-md" />

            {!processing ? (
              <div className="flex flex-col items-center text-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-display-lg text-dark-primary"
                  aria-hidden="true"
                >
                  document_scanner
                </span>
                <p className="font-title text-title-md text-dark-on-surface">
                  Acerca el celular a 15 cm
                </p>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  Lectura automática de monto y código de operación en menos de 0.8s.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center gap-gutter-md">
                <div className="w-12 h-12 rounded-full border-4 border-plin border-t-transparent animate-spin" />
                <p className="font-title text-title-md text-dark-on-surface">
                  Leyendo comprobante localmente...
                </p>
                <span className="font-mono text-mono-md text-plin">
                  Tesseract OCR · RAM
                </span>
              </div>
            )}
          </div>

          {/* Demo Simulation Buttons */}
          <div className="w-full max-w-[360px] flex flex-col gap-gutter-sm">
            <p className="hidden lg:block font-label text-label-sm text-dark-on-surface-variant mb-1">
              Prueba de lectura instantánea y detección antifraude:
            </p>
            <div className="w-full grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                disabled={processing}
                onClick={handleSimYape}
                className="min-h-12 rounded-md bg-yape text-on-yape font-label text-label-lg px-gutter-md inline-flex items-center justify-center gap-gutter-xs hover:opacity-95 active:scale-95 transition-transform disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  smartphone
                </span>
                <span>Simular Yape</span>
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={handleSimPlin}
                className="min-h-12 rounded-md bg-plin-container text-on-plin-container border border-plin font-label text-label-lg px-gutter-md inline-flex items-center justify-center gap-gutter-xs hover:brightness-95 active:scale-95 transition-transform disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  qr_code_2
                </span>
                <span>Simular Plin</span>
              </button>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={handleSimFraud}
              className="min-h-11 w-full rounded-md bg-light-error-container text-light-on-error-container border border-light-error font-label text-label-sm px-gutter-md inline-flex items-center justify-center gap-gutter-xs hover:brightness-95 active:scale-95 transition-transform disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                gpp_maybe
              </span>
              <span>Simular Comprobante Duplicado / Sospechoso</span>
            </button>
          </div>
        </main>

        {/* Privacy Note Footer */}
        <footer className="px-page-margin py-gutter-md text-center">
          <p className="font-body text-label-sm text-dark-on-surface-variant inline-flex items-center justify-center gap-gutter-xs">
            <span className="material-symbols-outlined text-body-md text-success" aria-hidden="true">
              verified_user
            </span>
            <span>Procesamiento efímero en RAM (Ley 29733): sin guardar foto</span>
          </p>
        </footer>
      </div>

      {/* Bottom-Sheet Confirmation Modal */}
      {scanResult && (
        <div
          className="fixed inset-0 z-40 bg-dark-surface-container-lowest/75 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmación de comprobante OCR"
        >
          <section className="w-full max-w-[390px] rounded-t-xl sm:rounded-xl bg-light-surface text-light-on-surface p-gutter-xl flex flex-col gap-gutter-md shadow-2xl">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span
                className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs ${
                  isDuplicate
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {isDuplicate ? 'error' : 'check_circle'}
                </span>
                <span>
                  {isDuplicate ? 'Duplicado bloqueado' : 'Comprobante válido - No duplicado'}
                </span>
              </span>

              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setScanResult(null)}
                className="w-9 h-9 rounded-full bg-light-surface-container inline-flex items-center justify-center hover:bg-light-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Anti-Fraud Red Alert */}
            {isDuplicate && scanResult.duplicateOf && (
              <div
                className="rounded-md bg-light-error-container border border-light-error p-gutter-md flex items-start gap-gutter-sm"
                role="alert"
              >
                <span className="material-symbols-outlined text-light-error shrink-0" aria-hidden="true">
                  report
                </span>
                <p className="font-label text-label-sm text-light-on-error-container">
                  ¡Alerta! El código de operación{' '}
                  <span className="font-mono">{scanResult.opCode}</span> ya fue registrado hoy a las{' '}
                  {scanResult.duplicateOf.time}.
                </p>
              </div>
            )}

            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Billetera detectada
                </span>
                <span
                  className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                    scanResult.method === 'Yape'
                      ? 'bg-yape-container text-on-yape-container'
                      : 'bg-plin-container text-on-plin-container'
                  }`}
                >
                  {scanResult.wallet}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Monto extraído
                </span>
                {!isEditingAmount ? (
                  <span className="font-display text-display-lg-mobile text-light-primary tabular-nums">
                    S/ {scanResult.amount.toFixed(2)}
                  </span>
                ) : (
                  <input
                    type="number"
                    step="0.10"
                    value={editAmountVal}
                    onChange={(e) => setEditAmountVal(e.target.value)}
                    aria-label="Editar monto extraído"
                    autoFocus
                    className="w-32 rounded-md border border-light-primary bg-light-surface px-gutter-sm py-1 text-right font-display text-headline-lg text-light-primary tabular-nums focus:outline-none"
                  />
                )}
              </div>

              <div className="flex items-center justify-between border-t border-light-outline-variant pt-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Código único
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {scanResult.opCode}
                </span>
              </div>
            </div>

            <p className="font-body text-label-sm text-light-on-surface-variant text-center">
              Procesamiento efímero en RAM (Ley 29733): no se almacena la foto.
            </p>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                disabled={isDuplicate}
                onClick={handleToggleEditAmount}
                className="min-h-12 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg inline-flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none"
              >
                {isEditingAmount ? 'Aplicar monto' : 'Editar monto'}
              </button>
              <button
                type="button"
                disabled={isDuplicate}
                onClick={handleConfirm}
                className="min-h-12 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center hover:bg-light-primary-container disabled:opacity-40 disabled:pointer-events-none"
              >
                {savedNotice ? '¡Guardado!' : 'Confirmar y Guardar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
