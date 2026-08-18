import React from 'react';
import { X, Keyboard, Laptop, Zap, Check } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (tab: string) => void;
  onOpenAddMaterial?: () => void;
  onOpenScanner?: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ 
  isOpen, 
  onClose,
  onNavigate,
  onOpenAddMaterial,
  onOpenScanner
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: '1', tab: 'dashboard', desc: '1. เปิดหน้าแดชบอร์ดภาพรวมสต็อกตามหมวดหมู่ (Dashboard)' },
    { key: '2', tab: 'receive', desc: '2. เปิดหน้าตรวจรับเข้าวัตถุดิบ & บรรจุภัณฑ์ (Receive)' },
    { key: '3', tab: 'rice_milling', desc: '3. เปิดหน้าสีข้าวเปลือก & ยิงสีคัดเกรด (Rice Milling)' },
    { key: '4', tab: 'milling', desc: '4. เปิดหน้าโรงบดแป้ง & ผงผักซูเปอร์ฟู้ด (Flour Milling)' },
    { key: '5', tab: 'production', desc: '5. เปิดหน้าสั่งผลิตพาสต้า Bulk ปรับสูตรได้ (Production)' },
    { key: '6', tab: 'sales', desc: '6. เปิดหน้าเบิกตัดขาย & ตัดสต็อกบรรจุภัณฑ์ (Sales & Packaging)' },
    { key: '7', tab: 'inventory', desc: '7. เปิดหน้าคลังสต็อกรวม & ปรับยอดตรวจนับ (Inventory)' },
    { key: '8', tab: 'report', desc: '8. เปิดหน้ารายงานสรุปผลผลิตรายเดือน & Traceability (Reports)' },
    { key: 'N', action: 'add', desc: 'เปิดหน้าต่างลงทะเบียนวัตถุดิบ / SKU ใหม่ (Add Material)' },
    { key: 'S', action: 'scan', desc: 'เปิดระบบกล้องสแกน Barcode / QR Lot ด่วน (Scan Lot)' },
    { key: 'D', desc: 'สลับโหมดหน้าจอ (Compact / Standard Density)' },
    { key: '?', desc: 'เปิดดูคู่มือคีย์ลัดสำหรับโน๊ตบุ๊ค (Shortcuts Guide)' },
    { key: 'Esc', desc: 'ปิดหน้าต่างป๊อปอัพ / โมดอล' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border-4 border-black rounded-none max-w-xl w-full shadow-2xl p-6 space-y-4 text-[#1D1D1B]">
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-black text-white rounded flex items-center justify-center font-black">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase italic tracking-tighter">
                คีย์ลัดสำหรับโน๊ตบุ๊ค (Notebook Hotkeys)
              </h3>
              <p className="text-[10px] uppercase font-bold tracking-widest text-neutral-500">
                Fast Laptop Keyboard Navigation & Operations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 border border-black/20 hover:border-black rounded text-neutral-500 hover:text-black cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-2 text-xs">
            {shortcuts.map((sc) => (
              <div
                key={sc.key + sc.desc}
                onClick={() => {
                  if (sc.tab && onNavigate) {
                    onNavigate(sc.tab);
                    onClose();
                  } else if (sc.action === 'add' && onOpenAddMaterial) {
                    onOpenAddMaterial();
                    onClose();
                  } else if (sc.action === 'scan' && onOpenScanner) {
                    onOpenScanner();
                    onClose();
                  }
                }}
                className="flex items-center justify-between p-2.5 bg-[#F9F9F4] border border-black/20 rounded hover:bg-[#F2F2EB] transition cursor-pointer"
              >
                <span className="font-bold text-neutral-700">{sc.desc}</span>
                <kbd className="px-2.5 py-1 bg-black text-white rounded font-mono font-black text-xs min-w-[28px] text-center shadow-xs">
                  {sc.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-[#E8F5E9] border-2 border-[#2E7D32] rounded flex items-center gap-2 text-[#2E7D32] text-xs font-bold">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>กดปุ่มตัวเลข 1-8 หรืออักษร N, S บนแป้นพิมพ์ของโน๊ตบุ๊คได้โดยตรง</span>
        </div>

        <div className="pt-2 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded cursor-pointer"
          >
            ปิดหน้าต่าง [Esc]
          </button>
        </div>
      </div>
    </div>
  );
};
