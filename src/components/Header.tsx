import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { 
  AlertTriangle, 
  QrCode, 
  RotateCcw, 
  UserCheck, 
  Calendar,
  Check,
  Plus,
  Laptop,
  Keyboard,
  Minimize2,
  Maximize2,
  User,
  UserPlus,
  Edit3,
  LogOut,
  Sparkles
} from 'lucide-react';
import { OperatorModal } from './OperatorModal';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenScanner: () => void;
  onOpenAddMaterial: () => void;
  onOpenShortcuts: () => void;
  isCompactMode: boolean;
  setIsCompactMode: (val: boolean | ((prev: boolean) => boolean)) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  setActiveTab, 
  onOpenScanner,
  onOpenAddMaterial,
  onOpenShortcuts,
  isCompactMode,
  setIsCompactMode
}) => {
  const { 
    lowStockAlerts, 
    currentOperator, 
    setCurrentOperator, 
    savedOperators,
    removeSavedOperator,
    resetToDefaultData, 
    clearAllStockToZero, 
    clearAllDataToBlank 
  } = useStock();
  
  const [showOperatorMenu, setShowOperatorMenu] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isOperatorModalOpen, setIsOperatorModalOpen] = useState(false);

  const tabs = [
    { id: 'dashboard', keyNumber: '1', label: '1. แดชบอร์ดภาพรวม', icon: '⊞', shortLabel: 'แดชบอร์ด' },
    { id: 'receive', keyNumber: '2', label: '2. รับเข้าวัตถุดิบ & แพ็กเกจจิ้ง', icon: '↓', shortLabel: 'รับเข้า' },
    { id: 'rice_milling', keyNumber: '3', label: '3. สีข้าว & ยิงสีคัดเกรด', icon: '🌾', shortLabel: 'สีข้าว/ยิงสี' },
    { id: 'milling', keyNumber: '4', label: '4. โรงบดแป้ง & ผงผัก', icon: '⚙', shortLabel: 'บดแป้ง' },
    { id: 'production', keyNumber: '5', label: '5. สั่งผลิตพาสต้า Bulk', icon: '⚡', shortLabel: 'ผลิตพาสต้า' },
    { id: 'sales', keyNumber: '6', label: '6. เบิกตัดขาย & แพ็กเกจจิ้ง', icon: '↑', shortLabel: 'เบิกตัดขาย' },
    { id: 'inventory', keyNumber: '7', label: '7. คลังสต็อก & สเปก', icon: '◍', shortLabel: 'คลังสต็อก', badge: lowStockAlerts.length },
    { id: 'report', keyNumber: '8', label: '8. รายงานผลผลิตรายเดือน', icon: '❒', shortLabel: 'รายงาน' }
  ];

  const currentDateFormatted = new Date().toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <>
      <header className="no-print bg-white border-b-2 border-black text-[#1D1D1B] sticky top-0 z-40 shadow-sm">
        {/* Top Banner: Brand, Hotkeys, Add Material & System Controls */}
        <div className="w-full max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand with Bold Typography Icon */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#345333] rounded flex items-center justify-center shadow flex-shrink-0">
              <div className="w-4 h-4 border-2 border-white rotate-45"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tighter uppercase italic leading-none flex items-center gap-1.5">
                  <span>RAITONG ORGANICS</span>
                  <span className="text-[#345333]">FARM</span>
                </h1>
                <span className="text-[9px] font-black uppercase not-italic px-1.5 py-0.5 rounded bg-black text-white hidden sm:inline-block">
                  โรงงานอินทรีย์ครบวงจร
                </span>
              </div>
              <p className="text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
                Organic Rice Mill • Superfood Flour • Pasta Processing & Traceability ERP
              </p>
            </div>
          </div>

          {/* Action Controls for Notebook High-Productivity */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            {/* PRIMARY: Add Raw Material / SKU Master Button */}
            <button
              onClick={onOpenAddMaterial}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-sm ring-1 ring-black/20"
              title="เพิ่มวัตถุดิบ/สินค้าใหม่เข้าระบบ (คีย์ลัด: N)"
            >
              <Plus className="w-4 h-4" />
              <span>+ เพิ่มวัตถุดิบ/สินค้า [N]</span>
            </button>

            {/* Quick Barcode Scanner Button */}
            <button
              onClick={onOpenScanner}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-xs"
              title="สแกน Barcode / QR Lot (คีย์ลัด: S)"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">สแกน QR [S]</span>
            </button>

            {/* Low Stock Alert Indicator */}
            {lowStockAlerts.length > 0 ? (
              <button
                onClick={() => setActiveTab('inventory')}
                className="flex items-center gap-1.5 bg-[#FFEBEE] px-2.5 sm:px-3 py-1.5 rounded border-2 border-[#FF5252] text-[#FF5252] transition hover:bg-[#ffe0e3] cursor-pointer"
                title="มีรายการวัตถุดิบหรือบรรจุภัณฑ์ต่ำกว่าเกณฑ์"
              >
                <span className="w-2 h-2 bg-[#FF5252] rounded-full animate-pulse"></span>
                <span className="text-xs font-black uppercase tracking-wider">
                  เตือนใกล้หมด: {lowStockAlerts.length}
                </span>
              </button>
            ) : (
              <div className="hidden lg:flex items-center gap-1.5 bg-[#E8F5E9] px-2.5 py-1.5 rounded border border-[#2E7D32] text-[#2E7D32]">
                <span className="w-2 h-2 bg-[#2E7D32] rounded-full"></span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  สต็อกปกติทุกรายการ
                </span>
              </div>
            )}

            {/* Operator Switcher / Entry */}
            <div className="relative">
              {currentOperator ? (
                <button
                  onClick={() => setShowOperatorMenu(!showOperatorMenu)}
                  className="flex items-center gap-1.5 bg-[#F2F2EB] hover:bg-neutral-200 border border-black/30 px-2.5 py-1.5 rounded text-xs font-bold transition cursor-pointer"
                  title="คลิกเพื่อแก้ไขชื่อ-สกุล หรือสลับผู้ใช้งาน"
                >
                  <UserCheck className="w-3.5 h-3.5 text-[#345333]" />
                  <span className="max-w-[130px] sm:max-w-[170px] truncate text-left">{currentOperator}</span>
                  <span className="text-[9px] opacity-60">▼</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsOperatorModalOpen(true)}
                  className="flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border-2 border-amber-500 px-3 py-1.5 rounded text-xs font-black transition cursor-pointer animate-pulse shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5 text-amber-700" />
                  <span>+ ระบุชื่อ-สกุล ผู้ใช้งาน</span>
                </button>
              )}

              {showOperatorMenu && (
                <div className="absolute right-0 mt-1 w-80 bg-white border-2 border-black shadow-2xl py-1 z-50 rounded-none">
                  <div className="px-3.5 py-2 bg-[#1D1D1B] text-white">
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-60 block">
                      ผู้เข้าปฏิบัติงานปัจจุบัน (Current Operator)
                    </span>
                    <p className="text-xs font-black text-green-400 truncate mt-0.5">
                      {currentOperator}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-1">
                    <button
                      onClick={() => {
                        setShowOperatorMenu(false);
                        setIsOperatorModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-bold hover:bg-[#F2F2EB] flex items-center gap-2 cursor-pointer transition"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#345333]" />
                      <span>แก้ไขชื่อ-นามสกุล / ตำแหน่ง</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowOperatorMenu(false);
                        setCurrentOperator('');
                        setIsOperatorModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-bold hover:bg-[#F2F2EB] flex items-center gap-2 cursor-pointer transition text-[#345333]"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#345333]" />
                      <span>+ เพิ่ม / สลับเป็นผู้ใช้งานคนอื่น</span>
                    </button>
                  </div>

                  {savedOperators.length > 0 && (
                    <div className="border-t border-black/15 pt-1 mt-1">
                      <div className="px-3 py-1 text-[9px] uppercase font-black tracking-widest text-neutral-400">
                        รายชื่อที่บันทึกไว้ในเครื่อง
                      </div>
                      <div className="max-h-36 overflow-y-auto">
                        {savedOperators.map((op) => (
                          <div
                            key={op}
                            className={`flex items-center justify-between px-3 py-1.5 text-xs font-bold hover:bg-[#F2F2EB] ${
                              currentOperator === op ? 'bg-[#F2F2EB] text-[#345333]' : 'text-[#1D1D1B]'
                            }`}
                          >
                            <button
                              onClick={() => {
                                setCurrentOperator(op);
                                setShowOperatorMenu(false);
                              }}
                              className="flex-1 text-left truncate cursor-pointer flex items-center gap-1.5"
                            >
                              <User className="w-3 h-3 text-neutral-400" />
                              <span className="truncate">{op}</span>
                              {currentOperator === op && <Check className="w-3 h-3 text-[#345333] flex-shrink-0" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-black/15 pt-1 mt-1">
                    <button
                      onClick={() => {
                        setCurrentOperator('');
                        setShowOperatorMenu(false);
                        setIsOperatorModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>ออกจากระบบ / ลบชื่อเพื่อเปลี่ยนกะ</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Reset Demo Data */}
            <button
              onClick={() => setShowResetConfirm(true)}
              className="p-1.5 text-neutral-400 hover:text-red-600 transition cursor-pointer"
              title="รีเซ็ตข้อมูลเริ่มต้น (Reset Data)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar: Optimized for Notebook displays with numbers 1-8 */}
        <nav className="w-full max-w-[1680px] mx-auto px-2 sm:px-4 lg:px-6 flex overflow-x-auto no-scrollbar border-t border-black/15 bg-[#FAF9F5]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-black tracking-tight whitespace-nowrap transition-colors relative cursor-pointer border-r border-black/10 ${
                  isActive
                    ? 'bg-white text-[#1D1D1B] border-b-2 border-b-[#345333]'
                    : 'text-neutral-600 hover:text-black hover:bg-black/5'
                }`}
              >
                <span className="w-4 h-4 rounded bg-black/10 text-neutral-800 text-[10px] font-mono flex items-center justify-center font-bold">
                  {tab.keyNumber}
                </span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="px-1.5 py-0.2 bg-red-600 text-white rounded-full text-[9px] font-mono font-bold animate-pulse">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Reset Confirmation Dialog */}
        {showResetConfirm && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white border-4 border-black max-w-md w-full p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <h3 className="font-black text-base uppercase text-[#1D1D1B] flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-red-600" />
                  <span>จัดการล้างระบบ & เคลียร์สต็อก (Clean System)</span>
                </h3>
              </div>
              
              <p className="text-xs text-neutral-600 leading-relaxed font-bold">
                เลือกรูปแบบการเคลียร์ข้อมูลเพื่อเตรียมระบบโรงงานให้เป็นระบบเปล่าพร้อมใช้งานจริง:
              </p>

              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    clearAllStockToZero();
                    setShowResetConfirm(false);
                  }}
                  className="w-full text-left p-3 border-2 border-black hover:bg-[#F2F2EB] transition flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-[#1D1D1B]">1. เคลียร์สต็อกทั้งหมดเป็น 0 กก./หน่วย (แนะนำ)</span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 bg-black text-white">0 Stock</span>
                  </div>
                  <span className="text-[11px] text-neutral-500 font-bold">
                    คงรายการ Master SKU ไว้ แต่ล้างยอดคงเหลือเป็น 0 และล้างประวัติการเคลื่อนไหวทั้งหมด
                  </span>
                </button>

                <button
                  onClick={() => {
                    resetToDefaultData();
                    setShowResetConfirm(false);
                  }}
                  className="w-full text-left p-3 border-2 border-black hover:bg-[#F2F2EB] transition flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-[#1D1D1B]">2. คืนค่ามาตรฐานโรงงานอินทรีย์ (สต็อกเริ่มต้น 0)</span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 bg-[#345333] text-white">Default SKUs</span>
                  </div>
                  <span className="text-[11px] text-neutral-500 font-bold">
                    โหลดรายการสินค้าและสูตรการผลิตมาตรฐาน พร้อมสต็อกคงเหลือ 0 กก.
                  </span>
                </button>

                <button
                  onClick={() => {
                    clearAllDataToBlank();
                    setShowResetConfirm(false);
                  }}
                  className="w-full text-left p-3 border-2 border-red-600 bg-red-50/50 hover:bg-red-100 transition flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-red-700">3. ล้างระบบว่างเปล่า 100% (ลบ SKU ทั้งหมด)</span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 bg-red-600 text-white">Blank All</span>
                  </div>
                  <span className="text-[11px] text-red-600/80 font-bold">
                    ลบรายการสินค้า วัตถุดิบ และประวัติทั้งหมด ผู้ใช้จะเป็นผู้สร้าง Master SKU เองทั้งหมด
                  </span>
                </button>
              </div>

              <div className="flex justify-end pt-2 border-t border-black/10">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 bg-neutral-200 text-black font-black text-xs uppercase rounded cursor-pointer hover:bg-neutral-300"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Operator Setup / Switch Modal */}
      <OperatorModal
        isOpen={isOperatorModalOpen}
        onClose={() => setIsOperatorModalOpen(false)}
        canClose={!!currentOperator}
      />
    </>
  );
};

