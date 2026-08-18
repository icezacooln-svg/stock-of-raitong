import React, { useState, useEffect } from 'react';
import { StockProvider, useStock } from './context/StockContext';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ReceiveView } from './components/ReceiveView';
import { RiceMillingView } from './components/RiceMillingView';
import { MillingView } from './components/MillingView';
import { ProductionView } from './components/ProductionView';
import { SalesDispatchView } from './components/SalesDispatchView';
import { InventoryView } from './components/InventoryView';
import { MonthlyReportView } from './components/MonthlyReportView';
import { ScannerModal } from './components/ScannerModal';
import { AddMaterialModal } from './components/AddMaterialModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { OperatorModal } from './components/OperatorModal';
import { motion, AnimatePresence } from 'motion/react';
import { QrCode, Plus, Keyboard, Sparkles, CheckCircle2 } from 'lucide-react';
import { StockItem, ItemCategory } from './types';

function MainContent() {
  const { currentOperator } = useStock();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [preselectedItemId, setPreselectedItemId] = useState<string | undefined>(undefined);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [isAddMaterialOpen, setIsAddMaterialOpen] = useState<boolean>(false);
  const [addMaterialInitialCat, setAddMaterialInitialCat] = useState<ItemCategory>('raw_material');
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isCompactMode, setIsCompactMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isOperatorModalOpen, setIsOperatorModalOpen] = useState<boolean>(false);

  // Automatically prompt for Name-Surname if currentOperator is blank
  useEffect(() => {
    if (!currentOperator) {
      setIsOperatorModalOpen(true);
    }
  }, [currentOperator]);

  const handleNavigate = (tab: string, itemId?: string) => {
    setActiveTab(tab);
    setPreselectedItemId(itemId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAddMaterial = (cat: ItemCategory = 'raw_material') => {
    setAddMaterialInitialCat(cat);
    setIsAddMaterialOpen(true);
  };

  const handleMaterialCreated = (createdItem: StockItem) => {
    setToastMessage(`ลงทะเบียนสินค้า "${createdItem.name}" (${createdItem.code}) สำเร็จ!`);
    setTimeout(() => setToastMessage(null), 5000);
    if (createdItem.category === 'raw_material' || createdItem.category === 'packaging') {
      handleNavigate('receive', createdItem.id);
    } else if (createdItem.subCategory === 'rice_paddy') {
      handleNavigate('rice_milling');
    } else if (createdItem.category === 'processed_intermediate') {
      handleNavigate('milling');
    } else {
      handleNavigate('inventory');
    }
  };

  // Keyboard Shortcuts for Notebook Users
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is actively typing in an input, textarea, or select
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        if (e.key === 'Escape') {
          (document.activeElement as HTMLElement)?.blur();
        }
        return;
      }

      if (e.key === '1') {
        e.preventDefault();
        handleNavigate('dashboard');
      } else if (e.key === '2') {
        e.preventDefault();
        handleNavigate('receive');
      } else if (e.key === '3') {
        e.preventDefault();
        handleNavigate('rice_milling');
      } else if (e.key === '4') {
        e.preventDefault();
        handleNavigate('milling');
      } else if (e.key === '5') {
        e.preventDefault();
        handleNavigate('production');
      } else if (e.key === '6') {
        e.preventDefault();
        handleNavigate('sales');
      } else if (e.key === '7') {
        e.preventDefault();
        handleNavigate('inventory');
      } else if (e.key === '8') {
        e.preventDefault();
        handleNavigate('report');
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleOpenAddMaterial('raw_material');
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsScannerOpen(true);
      } else if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsOpen(true);
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setIsCompactMode((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsScannerOpen(false);
        setIsAddMaterialOpen(false);
        setIsShortcutsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={`min-h-screen bg-[#F9F9F4] text-[#1D1D1B] flex flex-col font-sans selection:bg-black selection:text-white ${isCompactMode ? 'text-xs' : ''}`}>
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 p-3.5 bg-black text-white border-2 border-white shadow-2xl flex items-center gap-2.5 text-xs font-black uppercase tracking-wider"
          >
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenAddMaterial={() => handleOpenAddMaterial('raw_material')}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        isCompactMode={isCompactMode}
        setIsCompactMode={setIsCompactMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-6 py-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'dashboard' && (
              <DashboardView 
                onNavigate={handleNavigate} 
                onOpenAddMaterial={() => handleOpenAddMaterial('raw_material')}
              />
            )}

            {activeTab === 'receive' && (
              <ReceiveView
                preselectedItemId={preselectedItemId}
                onClearPreselection={() => setPreselectedItemId(undefined)}
                onOpenAddMaterial={() => handleOpenAddMaterial('raw_material')}
              />
            )}

            {activeTab === 'rice_milling' && (
              <RiceMillingView
                onOpenAddMaterial={() => handleOpenAddMaterial('raw_material')}
              />
            )}

            {activeTab === 'milling' && (
              <MillingView
                onOpenAddMaterial={() => handleOpenAddMaterial('processed_intermediate')}
              />
            )}

            {activeTab === 'production' && (
              <ProductionView 
                onOpenAddMaterial={() => handleOpenAddMaterial('finished_good')}
              />
            )}

            {activeTab === 'sales' && (
              <SalesDispatchView />
            )}

            {activeTab === 'inventory' && (
              <InventoryView
                onNavigate={handleNavigate}
                onOpenAddMaterial={handleOpenAddMaterial}
              />
            )}

            {activeTab === 'report' && (
              <MonthlyReportView />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Notebook Floating Productivity Dock */}
      <aside className="no-print fixed bottom-3 right-4 z-40 hidden md:flex items-center gap-2 bg-white/95 backdrop-blur border-2 border-black p-1.5 shadow-xl rounded-none">
        <button
          onClick={() => handleOpenAddMaterial('raw_material')}
          className="px-2.5 py-1 bg-[#345333] hover:bg-[#284127] text-white text-[11px] font-black uppercase rounded flex items-center gap-1.5 cursor-pointer shadow-xs"
          title="เพิ่มวัตถุดิบ/สินค้าใหม่ (N)"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ เพิ่มวัตถุดิบ [N]</span>
        </button>

        <button
          onClick={() => setIsScannerOpen(true)}
          className="p-1.5 bg-black hover:bg-neutral-800 text-white rounded cursor-pointer"
          title="สแกน Barcode / QR (S)"
        >
          <QrCode className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsShortcutsOpen(true)}
          className="p-1.5 bg-neutral-200 hover:bg-neutral-300 text-black rounded cursor-pointer"
          title="ดูรายการคีย์ลัดสำหรับโน๊ตบุ๊ค (?)"
        >
          <Keyboard className="w-4 h-4" />
        </button>
      </aside>

      {/* Modals */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onSelectLot={(item, lotNo) => {
          setIsScannerOpen(false);
          handleNavigate('receive', item.id);
        }}
      />

      <AddMaterialModal
        isOpen={isAddMaterialOpen}
        onClose={() => setIsAddMaterialOpen(false)}
        initialCategory={addMaterialInitialCat}
        onSuccess={handleMaterialCreated}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
        onNavigate={handleNavigate}
        onOpenAddMaterial={handleOpenAddMaterial}
        onOpenScanner={() => setIsScannerOpen(true)}
      />

      <OperatorModal
        isOpen={isOperatorModalOpen}
        onClose={() => setIsOperatorModalOpen(false)}
        canClose={!!currentOperator}
      />

      {/* App Footer */}
      <footer className="no-print bg-white border-t-2 border-black py-4 px-6 text-center text-xs font-bold text-neutral-500 mt-auto">
        <div className="max-w-[1680px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="tracking-wider uppercase text-[10px]">
            RAITONG ORGANICS FARM ERP • ระบบตัดสต็อกและตรวจสอบย้อนกลับมาตรฐานอินทรีย์
          </p>
          <div className="flex items-center gap-3 text-[10px] uppercase font-mono">
            <span>IFOAM • EU Organic • COR • Fair Trade • Organic Thailand</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <StockProvider>
      <MainContent />
    </StockProvider>
  );
}

export default App;
