import React, { useState, useEffect } from 'react';
import { useStock } from '../context/StockContext';
import { User, UserCheck, ShieldCheck, Plus, Check, Trash2, X, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OperatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  canClose?: boolean;
}

export const OperatorModal: React.FC<OperatorModalProps> = ({ 
  isOpen, 
  onClose,
  canClose = true 
}) => {
  const { currentOperator, setCurrentOperator, savedOperators, addSavedOperator, removeSavedOperator } = useStock();
  
  const [fullName, setFullName] = useState<string>('');
  const [role, setRole] = useState<string>('ฝ่ายคลังสินค้าและสต็อก');
  const [customRole, setCustomRole] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const predefinedRoles = [
    'ฝ่ายคลังสินค้าและสต็อก',
    'หัวหน้ากะ QC & Audit',
    'ช่างควบคุมโรงสีข้าว & เครื่องยิงสี',
    'ผู้ควบคุมไลน์บดแป้ง',
    'หัวหน้าไลน์ผลิตพาสต้า',
    'ฝ่ายจัดส่ง & เบิกขาย',
    'ผู้จัดการฝ่ายปฏิบัติการ / เจ้าของฟาร์ม',
    'กำหนดตำแหน่งเอง'
  ];

  // Preload current name if modifying
  useEffect(() => {
    if (currentOperator) {
      const match = currentOperator.match(/^(.*?)(?:\s*\((.*?)\))?$/);
      if (match) {
        setFullName(match[1].trim());
        const existingRole = match[2]?.trim() || '';
        if (predefinedRoles.includes(existingRole)) {
          setRole(existingRole);
          setCustomRole('');
        } else if (existingRole) {
          setRole('กำหนดตำแหน่งเอง');
          setCustomRole(existingRole);
        }
      }
    } else {
      setFullName('');
      setRole('ฝ่ายคลังสินค้าและสต็อก');
      setCustomRole('');
    }
  }, [isOpen, currentOperator]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError('กรุณาระบุชื่อ-นามสกุลจริงของผู้เข้าปฏิบัติงาน');
      return;
    }

    const finalRole = role === 'กำหนดตำแหน่งเอง' ? customRole.trim() : role;
    const formattedOperator = finalRole ? `${trimmedName} (${finalRole})` : trimmedName;

    setCurrentOperator(formattedOperator);
    addSavedOperator(formattedOperator);
    setError(null);
    onClose();
  };

  const handleSelectSaved = (savedOp: string) => {
    setCurrentOperator(savedOp);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white border-4 border-black max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-5 my-auto"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#345333] text-white flex items-center justify-center rounded shadow-sm flex-shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#345333] block">
                Raitong Organics Farm • Identity
              </span>
              <h2 className="text-lg sm:text-xl font-black uppercase text-[#1D1D1B] leading-tight">
                {currentOperator ? 'แก้ไข / สลับชื่อผู้ใช้งาน' : 'ระบุชื่อ-สกุล ก่อนเข้าใช้งานระบบ'}
              </h2>
            </div>
          </div>
          {canClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-neutral-200 text-neutral-500 hover:text-black transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Info Note */}
        <div className="bg-[#F2F2EB] border-l-4 border-[#345333] p-3 text-xs text-neutral-700 font-bold">
          กรุณากรอกชื่อ-นามสกุลจริง เพื่อใช้ระบุผู้รับผิดชอบในการลงบันทึกรับเข้าวัตถุดิบ เดินเครื่องโรงสี บดแป้ง ผลิตพาสต้า และการตรวจสอบย้อนกลับ (Traceability)
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-500 p-2.5 text-xs font-black text-red-700">
            {error}
          </div>
        )}

        {/* Form to enter/edit name */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-black uppercase text-[#1D1D1B] block mb-1.5">
              ชื่อ - นามสกุล ผู้ปฏิบัติงาน <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="เช่น นายเอกชัย ทรัพย์มั่นคง หรือ ชลธิชา พัฒนากิจ"
              className="w-full bg-[#F9F9F4] border-2 border-black px-3.5 py-2.5 text-sm font-bold text-[#1D1D1B] focus:outline-none focus:bg-white placeholder:text-neutral-400"
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase text-[#1D1D1B] block mb-1.5">
              ตำแหน่ง / แผนกความรับผิดชอบ
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-[#F9F9F4] border-2 border-black px-3.5 py-2.5 text-xs font-bold text-[#1D1D1B] focus:outline-none cursor-pointer mb-2"
            >
              {predefinedRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            {role === 'กำหนดตำแหน่งเอง' && (
              <input
                type="text"
                required
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="พิมพ์ระบุตำแหน่ง / ฝ่ายงาน..."
                className="w-full bg-[#F9F9F4] border border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#345333] hover:bg-[#284127] text-white font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-sm flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{currentOperator ? 'บันทึกและอัปเดตชื่อผู้ใช้งาน' : 'บันทึกชื่อและเข้าสู่ระบบ'}</span>
          </button>
        </form>

        {/* Previously Saved Staff List for Quick Switching */}
        {savedOperators.length > 0 && (
          <div className="pt-3 border-t-2 border-black/10 space-y-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400 block">
              รายชื่อผู้ปฏิบัติงานที่เคยบันทึกไว้ในเครื่อง (Quick Switch)
            </span>
            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
              {savedOperators.map((savedOp) => {
                const isCurrent = currentOperator === savedOp;
                return (
                  <div
                    key={savedOp}
                    className={`flex items-center justify-between p-2 border transition ${
                      isCurrent
                        ? 'border-black bg-[#F2F2EB] font-black'
                        : 'border-black/20 hover:border-black bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectSaved(savedOp)}
                      className="flex-1 text-left flex items-center gap-2 cursor-pointer text-xs"
                    >
                      <User className="w-3.5 h-3.5 text-[#345333]" />
                      <span className="truncate">{savedOp}</span>
                      {isCurrent && <span className="text-[10px] text-[#345333] font-black">(ใช้งานอยู่)</span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedOperator(savedOp)}
                      title="ลบออกจากรายชื่อที่จำไว้"
                      className="p-1 text-neutral-400 hover:text-red-600 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
