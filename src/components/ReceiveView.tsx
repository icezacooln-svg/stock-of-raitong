import React, { useState, useEffect } from 'react';
import { useStock } from '../context/StockContext';
import { StockItem, ORGANIC_CERT_OPTIONS } from '../types';
import { 
  ArrowDownLeft, 
  CheckCircle2, 
  Wheat, 
  ShoppingBag, 
  QrCode, 
  Printer, 
  Search, 
  ShieldCheck, 
  AlertCircle,
  Plus,
  Sparkles,
  Layers,
  ChevronRight,
  PackageCheck,
  Calendar,
  AlertTriangle,
  FileCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReceiveViewProps {
  preselectedItemId?: string;
  onClearPreselection?: () => void;
  onOpenAddMaterial?: () => void;
}

export const ReceiveView: React.FC<ReceiveViewProps> = ({ 
  preselectedItemId,
  onClearPreselection,
  onOpenAddMaterial 
}) => {
  const { items, receiveGoods, movements, currentOperator } = useStock();

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);

  // Form State
  const [quantity, setQuantity] = useState<number>(100);
  const [lotNumber, setLotNumber] = useState<string>('');
  const [referenceCode, setReferenceCode] = useState<string>('');
  const [costPerUnit, setCostPerUnit] = useState<number>(0);
  const [supplier, setSupplier] = useState<string>('');
  const [storageLocation, setStorageLocation] = useState<string>('');
  const [moistureActual, setMoistureActual] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState<string>('');
  
  // Date and Traceability State
  const [receivedDate, setReceivedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [mfdDate, setMfdDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [expDate, setExpDate] = useState<string>(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  // Multi-select Organic Certifications
  const [selectedOrganicCerts, setSelectedOrganicCerts] = useState<string[]>(['ปรับเปลี่ยน', 'IFOAM', 'EU']);

  // Packaging Inspection State
  const [packagingSize, setPackagingSize] = useState<string>('');
  const [packagingSpec, setPackagingSpec] = useState<string>('');
  const [packagingSource, setPackagingSource] = useState<string>('');
  const [packagingCondition, setPackagingCondition] = useState<'perfect' | 'has_defect'>('perfect');
  const [packagingDefectQty, setPackagingDefectQty] = useState<number>(0);
  const [packagingDefectReason, setPackagingDefectReason] = useState<string>('');

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPrintLabel, setShowPrintLabel] = useState<boolean>(false);
  const [lastReceivedData, setLastReceivedData] = useState<any>(null);

  // Filter selectable items (Raw materials & Packaging only - NEVER finished goods!)
  const receivableItems = items.filter(
    (i) => i.category === 'raw_material' || i.category === 'packaging'
  );

  const filteredItems = receivableItems.filter((item) => {
    const matchesCategory = 
      activeCategoryFilter === 'all' ||
      (activeCategoryFilter === 'rice' && (item.subCategory === 'rice_paddy' || item.subCategory === 'rice_milled')) ||
      (activeCategoryFilter === 'veg' && item.subCategory === 'vegetable') ||
      (activeCategoryFilter === 'fruit' && item.subCategory === 'fruit') ||
      (activeCategoryFilter === 'herb' && item.subCategory === 'herb') ||
      (activeCategoryFilter === 'pkg' && item.category === 'packaging');
    
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleSelectItem = (item: StockItem) => {
    setSelectedItem(item);
    setCostPerUnit(item.costPerUnit);
    setSupplier(item.supplier);
    setStorageLocation(item.storageLocation);
    
    // Set Organic Certifications
    if (item.organicCertifications && item.organicCertifications.length > 0) {
      setSelectedOrganicCerts(item.organicCertifications);
    } else {
      setSelectedOrganicCerts(['ปรับเปลี่ยน', 'IFOAM', 'EU']);
    }

    // Packaging Specs
    if (item.category === 'packaging') {
      setPackagingSize(item.packagingSize || '14 x 20 + 4 ซม.');
      setPackagingSpec(item.packagingSpec || 'ซองฟอยล์ Barrier หนา 120 micron Food Grade');
      setPackagingSource(item.packagingSourceOrigin || item.supplier);
      setPackagingCondition('perfect');
      setPackagingDefectQty(0);
      setPackagingDefectReason('');
    }

    // Auto-generate realistic Lot format
    const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const cleanCode = item.code.replace(/[^a-zA-Z0-9]/g, '').slice(-5);
    setLotNumber(`LOT-${cleanCode}-${today}-${Math.floor(Math.random() * 89 + 10)}`);
    setReferenceCode(`PO-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 899 + 100)}`);
    
    if (item.moistureStandardMax) {
      setMoistureActual(Number((item.moistureStandardMax - 0.5).toFixed(1)));
    } else {
      setMoistureActual(undefined);
    }
  };

  useEffect(() => {
    if (preselectedItemId) {
      const found = items.find((i) => i.id === preselectedItemId);
      if (found && (found.category === 'raw_material' || found.category === 'packaging')) {
        handleSelectItem(found);
      }
    } else if (!selectedItem && receivableItems.length > 0) {
      handleSelectItem(receivableItems[0]);
    }
  }, [preselectedItemId, items]);

  const toggleOrganicCert = (certId: string) => {
    if (selectedOrganicCerts.includes(certId)) {
      setSelectedOrganicCerts(selectedOrganicCerts.filter((c) => c !== certId));
    } else {
      setSelectedOrganicCerts([...selectedOrganicCerts, certId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setSuccessMessage(null);
    setErrorMessage(null);

    const payload = {
      itemId: selectedItem.id,
      quantity,
      lotNumber,
      referenceCode,
      operatorName: currentOperator,
      costPerUnit,
      supplier,
      storageLocation,
      receivedDate,
      mfdDate,
      expDate,
      moistureActual,
      organicCerts: selectedOrganicCerts,
      packagingSize: selectedItem.category === 'packaging' ? packagingSize : undefined,
      packagingSpec: selectedItem.category === 'packaging' ? packagingSpec : undefined,
      packagingSource: selectedItem.category === 'packaging' ? packagingSource : undefined,
      packagingCondition: selectedItem.category === 'packaging' ? packagingCondition : undefined,
      packagingDefectQty: selectedItem.category === 'packaging' && packagingCondition === 'has_defect' ? packagingDefectQty : 0,
      packagingDefectReason: selectedItem.category === 'packaging' && packagingCondition === 'has_defect' ? packagingDefectReason : undefined,
      notes
    };

    const res = receiveGoods(payload);

    if (res.success) {
      setSuccessMessage(res.message);
      setLastReceivedData({
        item: selectedItem,
        quantity: quantity - (packagingCondition === 'has_defect' ? packagingDefectQty : 0),
        lotNumber,
        referenceCode,
        receivedDate,
        organicCerts: selectedOrganicCerts,
        moistureActual,
        storageLocation,
        packagingCondition,
        packagingDefectQty
      });
      setShowPrintLabel(true);

      // Refresh lot number for next entry
      const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const cleanCode = selectedItem.code.replace(/[^a-zA-Z0-9]/g, '').slice(-5);
      setLotNumber(`LOT-${cleanCode}-${today}-${Math.floor(Math.random() * 89 + 10)}`);
      
      setTimeout(() => {
        setSuccessMessage(null);
      }, 6000);
    } else {
      setErrorMessage(res.message);
    }
  };

  const isPackaging = selectedItem?.category === 'packaging';
  const actualUsableQty = Math.max(0, quantity - (packagingCondition === 'has_defect' ? packagingDefectQty : 0));

  return (
    <div className="space-y-6 pb-12">
      {/* View Header */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0">
            ↓
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-[#1D1D1B]">
                01. รับเข้าวัตถุดิบ & บรรจุภัณฑ์ (Inward Receiving)
              </h2>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase border border-emerald-300 rounded">
                เฉพาะวัตถุดิบ & แพ็กเกจจิ้ง
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
              ตรวจรับมาตรฐานอินทรีย์ • ตรวจสอบสภาพบรรจุภัณฑ์ • ออก Lot No. สืบย้อนกลับ
            </p>
          </div>
        </div>

        {onOpenAddMaterial && (
          <button
            onClick={onOpenAddMaterial}
            className="px-3.5 py-2 bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ เพิ่มวัตถุดิบ/สินค้าใหม่ [N]</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-[#E8F5E9] border-2 border-[#2E7D32] text-[#2E7D32] flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#2E7D32] flex-shrink-0" />
              <p className="text-sm font-black uppercase tracking-wide">{successMessage}</p>
            </div>
            <button
              onClick={() => setShowPrintLabel(true)}
              className="px-3 py-1 bg-[#2E7D32] text-white text-xs font-bold uppercase rounded flex items-center gap-1.5 cursor-pointer hover:bg-[#1B5E20]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์ใบปะ Lot QR</span>
            </button>
          </motion.div>
        )}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 border-2 border-red-500 text-red-700 flex items-center gap-3 shadow-sm"
          >
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm font-black uppercase tracking-wide">{errorMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Form Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Item Selector (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border-2 border-black p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 block">
                เลือกวัตถุดิบหรือบรรจุภัณฑ์ที่จะรับเข้า
              </span>
              <span className="text-[11px] font-bold text-neutral-400 font-mono">
                {filteredItems.length} รายการ
              </span>
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'rice', label: '🌾 ข้าวเปลือก/ข้าวสาร' },
                { id: 'veg', label: '🥬 ผักสด' },
                { id: 'fruit', label: '🍌 ผลไม้' },
                { id: 'herb', label: '🌿 สมุนไพร' },
                { id: 'pkg', label: '📦 บรรจุภัณฑ์' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveCategoryFilter(f.id)}
                  className={`px-2.5 py-1 text-[11px] font-black uppercase rounded transition-colors cursor-pointer border ${
                    activeCategoryFilter === f.id
                      ? 'bg-black text-white border-black'
                      : 'bg-[#F2F2EB] text-[#1D1D1B] border-black/20 hover:bg-neutral-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อ, รหัส SKU, ฟาร์มต้นทาง..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F9F9F4] border border-black/30 rounded pl-9 pr-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
              />
            </div>

            {/* Item List */}
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    className={`p-3 border-2 transition-all cursor-pointer rounded-none relative text-left ${
                      isSelected
                        ? 'border-black bg-[#F2F2EB] ring-2 ring-black'
                        : 'border-black/20 hover:border-black bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <span className="font-mono text-[10px] font-black px-1.5 py-0.5 bg-black text-white rounded">
                            {item.code}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 font-bold uppercase rounded ${
                            item.category === 'packaging' ? 'bg-amber-100 text-amber-900' : 'bg-green-100 text-green-900'
                          }`}>
                            {item.category === 'packaging' ? '📦 บรรจุภัณฑ์' : '🌾 วัตถุดิบอินทรีย์'}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-black text-[#1D1D1B]">{item.name}</h4>
                        <p className="text-[10px] text-neutral-500 font-bold mt-0.5 truncate max-w-[280px]">
                          {item.supplier}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black font-mono block">
                          {item.currentStock.toLocaleString()} {item.unit}
                        </span>
                        <span className="text-[9px] text-neutral-400 font-bold uppercase">คงเหลือ</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Inward Receiving Details Form (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedItem ? (
            <form onSubmit={handleSubmit} className="bg-white border-2 border-black p-5 sm:p-6 shadow-sm space-y-5">
              {/* Form Title */}
              <div className="border-b-2 border-black pb-3 flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] text-[#345333] block">
                    บันทึกตรวจรับเข้าคลังสินค้า (QC & Inward)
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#1D1D1B] mt-0.5">
                    {selectedItem.name}
                  </h3>
                  <span className="font-mono text-xs text-neutral-500 font-bold">
                    SKU: {selectedItem.code} • จัดเก็บ: {selectedItem.storageLocation}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase text-neutral-400 block">สต็อกปัจจุบัน</span>
                  <span className="text-lg font-black font-mono text-[#345333]">
                    {selectedItem.currentStock.toLocaleString()} {selectedItem.unit}
                  </span>
                </div>
              </div>

              {/* 1. SECTION: จำนวนและวันที่รับเข้า (Quantity & Traceability Dates) */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-2.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#345333]" />
                  <span>1. จำนวนที่รับเข้า & วันที่ตรวจสอบย้อนกลับ (Traceability Dates)</span>
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      จำนวนที่ส่งมา ({selectedItem.unit}) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ต้นทุนต่อหน่วย (บาท/{selectedItem.unit})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={costPerUnit}
                      onChange={(e) => setCostPerUnit(Number(e.target.value))}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      วันที่รับเข้าจริง (Received Date) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={receivedDate}
                      onChange={(e) => setReceivedDate(e.target.value)}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      วันที่ผลิต/เก็บเกี่ยว (MFD Date)
                    </label>
                    <input
                      type="date"
                      value={mfdDate}
                      onChange={(e) => setMfdDate(e.target.value)}
                      className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      วันหมดอายุ (EXP Date)
                    </label>
                    <input
                      type="date"
                      value={expDate}
                      onChange={(e) => setExpDate(e.target.value)}
                      className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>
                </div>
              </div>

              {/* 2. SECTION: เลข Lot และเอกสารอ้างอิง PO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    หมายเลข Lot No. วัตถุดิบ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={lotNumber}
                    onChange={(e) => setLotNumber(e.target.value)}
                    className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none focus:bg-white"
                  />
                  <span className="text-[10px] text-neutral-400 mt-0.5 block">
                    สืบย้อนกลับสู่แปลงปลูก / แหล่งผลิต
                  </span>
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    เลขที่ใบสั่งซื้อ / เอกสารส่งมอบ (PO / DO Ref) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* 3. SECTION: มาตรฐานการรับรองเกษตรอินทรีย์ (เลือกได้มากกว่า 1 อย่าง) */}
              <div className="bg-[#F9F9F4] border-2 border-black p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-[#345333] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#345333]" />
                    <span>มาตรฐานรับรองอินทรีย์ (เลือกได้หลายมาตรฐาน):</span>
                  </label>
                  <span className="text-[10px] font-bold text-neutral-500">
                    เลือก {selectedOrganicCerts.length} มาตรฐาน
                  </span>
                </div>
                <p className="text-[11px] text-neutral-600">
                  เลือกมาตรฐานที่ระบุบนใบรับรองของซัพพลายเออร์ล็อตนี้ เช่น ปรับเปลี่ยน, IFOAM, EU, COR, FT:
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {ORGANIC_CERT_OPTIONS.map((opt) => {
                    const isChecked = selectedOrganicCerts.includes(opt.id);
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => toggleOrganicCert(opt.id)}
                        className={`px-2.5 py-2 text-xs font-black text-left rounded border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isChecked
                            ? 'bg-[#345333] text-white border-black shadow-xs'
                            : 'bg-white text-[#1D1D1B] border-black/20 hover:border-black'
                        }`}
                      >
                        <span className="truncate">{opt.id}</span>
                        <span className={`text-[10px] font-mono ${isChecked ? 'text-green-200' : 'text-neutral-400'}`}>
                          {isChecked ? '✓' : '+'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. SECTION เฉพาะกรณีรับเข้าบรรจุภัณฑ์ (PACKAGING DETAILS & INSPECTION) */}
              {isPackaging && (
                <div className="bg-amber-50 border-2 border-amber-500 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                      <PackageCheck className="w-4 h-4 text-amber-700" />
                      <span>รายละเอียดสเปก & ตรวจสอบสภาพบรรจุภัณฑ์ (Packaging QC)</span>
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 bg-amber-200 text-amber-900 font-bold rounded">
                      ตรวจรับแพ็กเกจจิ้ง
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-black uppercase text-amber-900 block mb-1">
                        ขนาดบรรจุภัณฑ์ (Dimensions / Size) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={packagingSize}
                        onChange={(e) => setPackagingSize(e.target.value)}
                        placeholder="เช่น 14 x 20 + 4 ซม. (บรรจุ 250g)"
                        className="w-full bg-white border border-amber-400 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-black uppercase text-amber-900 block mb-1">
                        สเปกความหนา & วัสดุ (Specification) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={packagingSpec}
                        onChange={(e) => setPackagingSpec(e.target.value)}
                        placeholder="เช่น Foil Barrier หนา 120 micron กันแสง/ชื้น 100%"
                        className="w-full bg-white border border-amber-400 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase text-amber-900 block mb-1">
                      แหล่งที่มา / โรงงานผู้ผลิต (Source & Manufacturer)
                    </label>
                    <input
                      type="text"
                      value={packagingSource}
                      onChange={(e) => setPackagingSource(e.target.value)}
                      placeholder="เช่น บริษัท เอโคแพ็ค เอเชีย จำกัด (โรงงานสมุทรปราการ)"
                      className="w-full bg-white border border-amber-400 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>

                  {/* ตรวจเช็คสภาพความสมบูรณ์ */}
                  <div className="pt-2 border-t border-amber-300">
                    <label className="text-[11px] font-black uppercase text-amber-950 block mb-2">
                      ผลการตรวจเช็คสภาพความสมบูรณ์ (Physical Integrity Inspection):
                    </label>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPackagingCondition('perfect');
                          setPackagingDefectQty(0);
                          setPackagingDefectReason('');
                        }}
                        className={`p-2.5 text-left rounded border-2 transition-all cursor-pointer flex items-center justify-between ${
                          packagingCondition === 'perfect'
                            ? 'bg-[#2E7D32] text-white border-black font-black'
                            : 'bg-white text-[#1D1D1B] border-amber-300 hover:border-black'
                        }`}
                      >
                        <div>
                          <p className="text-xs">✓ สภาพสมบูรณ์ 100% (Pass QC)</p>
                          <p className="text-[10px] opacity-80 font-normal">ไม่มีรอยฉีกขาด ซิปประกบสนิท</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPackagingCondition('has_defect')}
                        className={`p-2.5 text-left rounded border-2 transition-all cursor-pointer flex items-center justify-between ${
                          packagingCondition === 'has_defect'
                            ? 'bg-red-700 text-white border-black font-black'
                            : 'bg-white text-red-800 border-red-300 hover:border-red-600'
                        }`}
                      >
                        <div>
                          <p className="text-xs">⚠ พบชำรุด / มีตำหนิ (Defect Found)</p>
                          <p className="text-[10px] opacity-80 font-normal">ระบุจำนวนและสาเหตุที่ชำรุด</p>
                        </div>
                      </button>
                    </div>

                    {packagingCondition === 'has_defect' && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-400 rounded space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-black uppercase text-red-900 block mb-1">
                              จำนวนที่ชำรุดเสียหาย ({selectedItem.unit}) <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="number"
                              min="1"
                              max={quantity}
                              required
                              value={packagingDefectQty}
                              onChange={(e) => setPackagingDefectQty(Number(e.target.value))}
                              className="w-full bg-white border-2 border-red-500 px-3 py-1.5 text-xs font-black font-mono text-red-900 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black uppercase text-red-900 block mb-1">
                              ระบุสาเหตุ / ลักษณะความเสียหาย <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="เช่น กล่องเปียกชื้น, ซองรั่ว, รอยพับฉีก, ซิปล็อคไม่ประกบ"
                              value={packagingDefectReason}
                              onChange={(e) => setPackagingDefectReason(e.target.value)}
                              className="w-full bg-white border-2 border-red-500 px-3 py-1.5 text-xs font-bold text-red-900 focus:outline-none"
                            />
                          </div>
                        </div>
                        <p className="text-[11px] font-bold text-red-700">
                          * ระบบจะบันทึกรับเข้าคลังเฉพาะยอดที่สมบูรณ์: <span className="font-mono font-black text-black">{actualUsableQty} {selectedItem.unit}</span> และบันทึกของเสีย {packagingDefectQty} {selectedItem.unit} ลงในบันทึก QC
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 5. SECTION ค่าความชื้น (กรณีวัตถุดิบทางการเกษตร) */}
              {!isPackaging && selectedItem.moistureStandardMax && (
                <div className="bg-blue-50 border border-blue-300 p-3.5 space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-black uppercase text-blue-900">
                      ตรวจวัดค่าความชื้น (% Moisture Content)
                    </label>
                    <span className="text-[10px] font-bold font-mono text-blue-700">
                      เกณฑ์มาตรฐานไม่เกิน: {selectedItem.moistureStandardMax}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      step="0.1"
                      value={moistureActual || ''}
                      onChange={(e) => setMoistureActual(Number(e.target.value))}
                      placeholder="เช่น 12.5"
                      className="w-32 bg-white border-2 border-blue-500 px-3 py-1.5 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                    <span className="text-xs font-bold text-neutral-600">%</span>
                    {moistureActual !== undefined && (
                      <span className={`text-xs font-black px-2 py-0.5 rounded ${
                        moistureActual <= selectedItem.moistureStandardMax
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {moistureActual <= selectedItem.moistureStandardMax ? '✓ ผ่านเกณฑ์ความชื้น' : '⚠ ความชื้นเกินเกณฑ์ ต้องอบลดความชื้น'}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* 6. ฟาร์มต้นทาง & หมายเหตุ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    แหล่งปลูก / ฟาร์มต้นทาง / ซัพพลายเออร์
                  </label>
                  <input
                    type="text"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    ตำแหน่งจัดเก็บ / ไซโล
                  </label>
                  <input
                    type="text"
                    value={storageLocation}
                    onChange={(e) => setStorageLocation(e.target.value)}
                    className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  หมายเหตุผลการตรวจรับ / บันทึกเพิ่มเติม
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="เช่น ตรวจนับครบถ้วน สภาพเมล็ดแห้งสนิท ไร้มอดและแมลงเจือปน..."
                  className="w-full bg-[#F9F9F4] border border-black/40 p-2.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
                />
              </div>

              {/* Submit Action */}
              <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-left">
                  <span className="text-[10px] font-bold text-neutral-500 block">ยอดรับเข้าสต็อกจริง</span>
                  <span className="text-base sm:text-lg font-black font-mono text-[#345333]">
                    {actualUsableQty.toLocaleString()} {selectedItem.unit}
                  </span>
                  {packagingCondition === 'has_defect' && packagingDefectQty > 0 && (
                    <span className="text-[10px] text-red-600 font-bold block">
                      (หักชำรุด {packagingDefectQty} {selectedItem.unit})
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 bg-[#345333] hover:bg-[#284127] text-white font-black text-xs uppercase tracking-wider rounded border-2 border-black cursor-pointer shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ยืนยันบันทึกรับเข้า & ออก Lot [Enter]</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white border-2 border-black p-12 text-center">
              <p className="text-sm font-bold text-neutral-500">กรุณาเลือกรายการวัตถุดิบหรือบรรจุภัณฑ์จากตารางด้านซ้าย</p>
            </div>
          )}
        </div>
      </div>

      {/* Label Print Modal / QR Trace Preview */}
      {showPrintLabel && lastReceivedData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border-4 border-black max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-start border-b-2 border-black pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-[#345333] tracking-widest block">
                  ใบปะสินค้า & QR Code ตรวจสอบย้อนกลับ
                </span>
                <h3 className="text-base font-black">{lastReceivedData.item.name}</h3>
              </div>
              <button
                onClick={() => setShowPrintLabel(false)}
                className="text-lg font-black hover:text-red-500 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="border-2 border-dashed border-black p-4 bg-[#F9F9F4] space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase">RAITONG ORGANICS FARM</span>
                <span className="text-[10px] font-mono font-bold">{lastReceivedData.receivedDate}</span>
              </div>
              
              <div className="bg-white p-3 border border-black text-center space-y-1">
                <p className="text-[10px] uppercase font-bold text-neutral-400">LOT NUMBER</p>
                <p className="text-sm sm:text-base font-mono font-black text-[#1D1D1B]">
                  {lastReceivedData.lotNumber}
                </p>
                <div className="w-24 h-24 mx-auto bg-neutral-100 border border-black flex items-center justify-center my-2">
                  <QrCode className="w-20 h-20 text-black" />
                </div>
                <p className="text-[10px] font-mono text-neutral-500">Scan for Organic Traceability</p>
              </div>

              <div className="text-xs space-y-1 pt-1">
                <div className="flex justify-between">
                  <span className="text-neutral-500">จำนวนรับเข้า:</span>
                  <span className="font-black font-mono">{lastReceivedData.quantity} {lastReceivedData.item.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">มาตรฐานอินทรีย์:</span>
                  <span className="font-bold text-[#345333]">{lastReceivedData.organicCerts?.join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">จุดจัดเก็บ:</span>
                  <span className="font-bold">{lastReceivedData.storageLocation}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  window.print();
                  setShowPrintLabel(false);
                }}
                className="flex-1 py-2.5 bg-black text-white font-black text-xs uppercase tracking-wider rounded cursor-pointer hover:bg-neutral-800 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>พิมพ์ป้าย (Print Label)</span>
              </button>
              <button
                onClick={() => setShowPrintLabel(false)}
                className="px-4 py-2.5 bg-neutral-200 hover:bg-neutral-300 text-black font-black text-xs uppercase rounded cursor-pointer"
              >
                ปิด
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
