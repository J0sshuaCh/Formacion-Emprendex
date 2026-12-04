import { ShellLayout } from './components/ShellLayout';
import { CuadreCajaScreen } from './screens/CuadreCajaScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MasReportesScreen } from './screens/MasReportesScreen';
import { MovimientosScreen } from './screens/MovimientosScreen';
import { OcrScannerScreen } from './screens/OcrScannerScreen';
import { PosVenderScreen } from './screens/PosVenderScreen';
import { useEmprendeStore } from './store/useEmprendeStore';

export default function App() {
  const {
    state,
    metrics,
    navigate,
    login,
    setRole,
    setPhone,
    toggleOnline,
    completeOnboarding,
    recordSale,
    recordExpense,
    voidTransaction,
    dismissDuplicateBanner,
    saveCuadre,
    upsertCatalogProduct,
    deleteCatalogProduct,
    toggleCreditConsent,
    setShowTutorialModal,
    findOpCodeTx,
  } = useEmprendeStore();

  if (state.screen === 'login') {
    return (
      <LoginScreen
        storeName={state.storeName}
        city={state.city}
        role={state.role}
        phone={state.phone}
        isOnline={state.isOnline}
        openingCash={state.openingCash}
        frequentProductNames={state.frequentProductNames}
        onSetRole={setRole}
        onSetPhone={setPhone}
        onToggleOnline={toggleOnline}
        onLoginSuccess={() => login()}
        onCompleteOnboarding={completeOnboarding}
      />
    );
  }

  if (state.screen === 'ocr') {
    return (
      <OcrScannerScreen
        onNavigate={navigate}
        findOpCodeTx={findOpCodeTx}
        onConfirmScan={(payload) => {
          recordSale(payload);
        }}
      />
    );
  }

  return (
    <ShellLayout
      activeScreen={state.screen}
      storeName={state.storeName}
      role={state.role}
      isOnline={state.isOnline}
      isProPlan={state.isProPlan}
      dayTotal={metrics.totalSales}
      onNavigate={navigate}
      onToggleOnline={toggleOnline}
      onOpenTutorial={() => {
        if (state.screen !== 'vender') {
          navigate('vender');
        }
        setShowTutorialModal(true);
      }}
    >
      {state.screen === 'vender' && (
        <PosVenderScreen
          dayTotal={metrics.totalSales}
          catalog={state.catalog}
          frequentProductNames={state.frequentProductNames}
          showTutorial={state.showTutorialModal}
          onCloseTutorial={() => setShowTutorialModal(false)}
          onNavigate={navigate}
          onRecordSale={recordSale}
          onRecordExpense={recordExpense}
        />
      )}

      {state.screen === 'movimientos' && (
        <MovimientosScreen
          totalSales={metrics.totalSales}
          totalOps={metrics.totalOps}
          efectivo={metrics.efectivo}
          yape={metrics.yape}
          plin={metrics.plin}
          otros={metrics.otros}
          expenses={metrics.expenses}
          profit={metrics.profit}
          estimatedMarginPct={metrics.estimatedMarginPct}
          topProducts={state.topProducts}
          hourlySales={state.hourlySales}
          transactions={state.transactions}
          duplicateBannerDismissed={state.duplicateBannerDismissed}
          onDismissDuplicateBanner={dismissDuplicateBanner}
          onVoidTransaction={voidTransaction}
        />
      )}

      {state.screen === 'cuadre' && (
        <CuadreCajaScreen
          openingCash={state.openingCash}
          efectivo={metrics.efectivo}
          expenses={metrics.expenses}
          expectedCash={metrics.expectedCash}
          digitalTotal={metrics.digitalTotal}
          lastCuadre={state.lastCuadre}
          onSaveCuadre={saveCuadre}
          onNavigate={navigate}
        />
      )}

      {state.screen === 'mas' && (
        <MasReportesScreen
          storeName={state.storeName}
          totalSales={metrics.totalSales}
          totalOps={metrics.totalOps}
          openingCash={state.openingCash}
          efectivo={metrics.efectivo}
          digitalTotal={metrics.digitalTotal}
          expenses={metrics.expenses}
          profit={metrics.profit}
          topProducts={state.topProducts}
          lastCuadre={state.lastCuadre}
          catalog={state.catalog}
          transactions={state.transactions}
          creditConsent={state.creditConsent}
          onToggleCreditConsent={toggleCreditConsent}
          onUpsertProduct={upsertCatalogProduct}
          onDeleteProduct={deleteCatalogProduct}
          onOpenTutorial={() => setShowTutorialModal(true)}
          onNavigate={navigate}
        />
      )}
    </ShellLayout>
  );
}
