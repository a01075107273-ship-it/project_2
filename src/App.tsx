import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { ItemCatalog } from './components/ItemCatalog';
import { ExcelBulkUpload } from './components/ExcelBulkUpload';
import { CheckoutManagement } from './components/CheckoutManagement';
import { InfoDeskScanner } from './components/InfoDeskScanner';
import { OverdueManagement } from './components/OverdueManagement';
import { BarcodeModal } from './components/BarcodeModal';
import { AuthScreen } from './components/AuthScreen';

const AppContent: React.FC = () => {
  const { isAuthenticated, activeTab, selectedItemForModal, setSelectedItemForModal } = useApp();

  // If user is not authenticated, display the login / registration portal
  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#111827] flex flex-col font-sans selection:bg-black selection:text-white">
      {/* Top Header & Navigation */}
      <Navbar />

      {/* Main Workspace View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'items' && <ItemCatalog />}
        {activeTab === 'excel_upload' && <ExcelBulkUpload />}
        {activeTab === 'checkout_approval' && <CheckoutManagement />}
        {activeTab === 'infodesk' && <InfoDeskScanner />}
        {activeTab === 'overdue_management' && <OverdueManagement />}
      </main>

      {/* Barcode & Label Print Modal */}
      {selectedItemForModal && (
        <BarcodeModal
          item={selectedItemForModal}
          onClose={() => setSelectedItemForModal(null)}
        />
      )}

      {/* Global Technical Footer with Bold Typography */}
      <footer className="bg-white border-t-2 border-black py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest">
              SYSTEM_CORE
            </span>
            <span className="font-bold text-black uppercase tracking-tight">
              사내 시약·자산·전자기기 반입/반출 관리 시스템
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-neutral-600 font-bold">
            <span>SUPABASE AUTH: ACTIVE</span>
            <span>//</span>
            <span>MSDS HAZMAT: COMPLIANT</span>
            <span>//</span>
            <span>CODE128 SCANNER: READY</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

