import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { 
  Wheat, 
  CheckCircle2, 
  AlertTriangle, 
  History, 
  Scale, 
  Sparkles,
  Eye,
  Sliders,
  Calendar,
  Layers,
  ArrowRight,
  Info,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RiceMillingViewProps {
  onOpenAddMaterial?: () => void;
}

export const RiceMillingView: React.FC<RiceMillingViewProps> = ({ onOpenAddMaterial }) => {
  const { 
    items, 
    executeRiceMilling, 
    executeColorSorting, 
    riceMillingRecords, 
    colorSortingRecords, 
    currentOperator 
  } = useStock();

  // Active View Tab: 'milling' | 'color_sorting'
  const [activeTab, setActiveTab] = useState<'milling' | 'color_sorting'>('milling');

  // ข้าวเปลือกที่มีในคลัง
  const paddyItems = items.filter((i) => i.subCategory === 'rice_paddy');
  // ข้าวสารคัดเกรดปลายทาง
  const milledItems = items.filter((i) => i.subCategory === 'rice_milled' && i.id !== 'rice-by-broken' && i.id !== 'rice-by-bran');
  // ข้าวกล้องหรือข้าวสารที่นำมายิงสีได้
  const sortableRiceItems = items.filter((i) => 
    i.subCategory === 'rice_milled' || i.category === 'raw_material'
  );

  // -------------------------------------------------------------
  // TAB 1: RICE MILLING STATE (โรงสีข้าวเปลือก)
  // -------------------------------------------------------------
  const [selectedPaddyId, setSelectedPaddyId] = useState<string>('rice-paddy-105');
  const [selectedMilledId, setSelectedMilledId] = useState<string>('rice-mill-105');
  const [paddyInputQty, setPaddyInputQty] = useState<number>(1000);
  const [paddyLotNumber, setPaddyLotNumber] = useState<string>('LOT-PAD105-260817-01');
  const [milledLotNumber, setMilledLotNumber] = useState<string>('LOT-RIC105-260817-MILL');
  const [millingMoisture, setMillingMoisture] = useState<number>(13.2);

  // Outputs
  const [milledOutputQty, setMilledOutputQty] = useState<number>(650);
  const [brokenRiceQty, setBrokenRiceQty] = useState<number>(45);
  const [riceBranQty, setRiceBranQty] = useState<number>(95);
  const [huskQty, setHuskQty] = useState<number>(200);
  const [colorSorterLossQty, setColorSorterLossQty] = useState<number>(10);
  
  const [millingDate, setMillingDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [millingMachineId, setMillingMachineId] = useState<string>('Satake 10-Tons Rice Milling Unit A');
  const [millingNotes, setMillingNotes] = useState<string>('สีข้าวเปลือกความชื้น 13.2% ได้ข้าวสารคุณภาพดีและข้าวหักส่งต่อไปแผนกบดแป้ง');

  // -------------------------------------------------------------
  // TAB 2: COLOR SORTING STATE (เครื่องยิงสีคัดเกรด)
  // -------------------------------------------------------------
  const COLOR_SORTING_PRESETS = [
    {
      id: 'cs-brown-clean',
      title: '✨ ข้าวกล้องหอมมะลิ → ยิงสีคัดแยกสิ่งเจือปน & เมล็ดด่างดำ (เกรดพรีเมียม A)',
      inputRiceId: 'rice-mill-brown105',
      outputGradeAId: 'rice-mill-brown105',
      secondaryRiceId: 'rice-mill-brown105',
      defaultInput: 500,
      expectedGradeAPct: 95.0,
      expectedSecondaryPct: 2.5,
      expectedRejectPct: 2.5,
      machine: 'Anzai Optical Color Sorter 4-Chutes (CCD Laser)'
    },
    {
      id: 'cs-white-jas105',
      title: '✨ ข้าวหอมมะลิ 105 → ยิงสีคัดแยกเมล็ดด่างดำ/เขียว/เมล็ดข้าวสารเกรดส่งออก',
      inputRiceId: 'rice-mill-105',
      outputGradeAId: 'rice-mill-105',
      secondaryRiceId: 'rice-by-broken',
      defaultInput: 1000,
      expectedGradeAPct: 96.5,
      expectedSecondaryPct: 2.0,
      expectedRejectPct: 1.5,
      machine: 'Satake Full-Color RGB Sorter'
    },
    {
      id: 'cs-riceberry',
      title: '✨ ข้าวไรซ์เบอร์รี่ → ยิงสีคัดเมล็ดแดง/เมล็ดลาย/สิ่งแปลกปลอมเกรดส่งออก',
      inputRiceId: 'rice-mill-rb',
      outputGradeAId: 'rice-mill-rb',
      secondaryRiceId: 'rice-mill-rb',
      defaultInput: 600,
      expectedGradeAPct: 95.0,
      expectedSecondaryPct: 3.0,
      expectedRejectPct: 2.0,
      machine: 'Anzai Optical Color Sorter 4-Chutes'
    }
  ];

  const [selectedSortPreset, setSelectedSortPreset] = useState(COLOR_SORTING_PRESETS[0]);
  const [sortInputRiceId, setSortInputRiceId] = useState<string>(COLOR_SORTING_PRESETS[0].inputRiceId);
  const [sortGradeAItemId, setSortGradeAItemId] = useState<string>(COLOR_SORTING_PRESETS[0].outputGradeAId);
  const [sortSecondaryItemId, setSortSecondaryItemId] = useState<string>(COLOR_SORTING_PRESETS[0].secondaryRiceId);
  
  const [sortInputQty, setSortInputQty] = useState<number>(500);
  const [sortInputLotNumber, setSortInputLotNumber] = useState<string>('LOT-RIC-BROWN-RAW-01');
  const [sortGradeALotNumber, setSortGradeALotNumber] = useState<string>('LOT-GRADEA-260817-01');
  const [sortSecondaryLotNumber, setSortSecondaryLotNumber] = useState<string>('LOT-SORT-SEC-260817-01');
  
  const [sortGradeAOutputQty, setSortGradeAOutputQty] = useState<number>(475);
  const [sortSecondaryOutputQty, setSortSecondaryOutputQty] = useState<number>(12.5);
  const [sortRejectQty, setSortRejectQty] = useState<number>(12.5);
  
  const [sortDate, setSortDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [sortMachineId, setSortMachineId] = useState<string>(COLOR_SORTING_PRESETS[0].machine);
  const [sortNotes, setSortNotes] = useState<string>('ยิงสีคัดแยกเมล็ดด่างดำ เมล็ดเขียว และสิ่งแปลกปลอมออก 100%');

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Computed values
  const currentPaddy = items.find((i) => i.id === selectedPaddyId);
  const currentMilled = items.find((i) => i.id === selectedMilledId);
  const totalSumMillingOutput = milledOutputQty + brokenRiceQty + riceBranQty + huskQty + colorSorterLossQty;
  const millingYieldPct = paddyInputQty > 0 ? Number(((milledOutputQty / paddyInputQty) * 100).toFixed(1)) : 0;

  const currentSortInput = items.find((i) => i.id === sortInputRiceId);
  const currentSortGradeA = items.find((i) => i.id === sortGradeAItemId);
  const currentSortSecondary = items.find((i) => i.id === sortSecondaryItemId);
  const totalSumSortOutput = sortGradeAOutputQty + sortSecondaryOutputQty + sortRejectQty;
  const sortYieldPct = sortInputQty > 0 ? Number((((sortGradeAOutputQty + sortSecondaryOutputQty) / sortInputQty) * 100).toFixed(1)) : 0;

  const handlePaddyInputQtyChange = (qty: number) => {
    setPaddyInputQty(qty);
    if (qty > 0) {
      setMilledOutputQty(Number(((qty * 65.0) / 100).toFixed(1)));
      setBrokenRiceQty(Number(((qty * 4.5) / 100).toFixed(1)));
      setRiceBranQty(Number(((qty * 9.5) / 100).toFixed(1)));
      setHuskQty(Number(((qty * 20.0) / 100).toFixed(1)));
      setColorSorterLossQty(Number(((qty * 1.0) / 100).toFixed(1)));
    }
  };

  const handleMillingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!currentPaddy || !currentMilled) {
      setErrorMessage('กรุณาเลือกข้าวเปลือกต้นทางและข้าวสารปลายทาง');
      return;
    }

    if (currentPaddy.currentStock < paddyInputQty) {
      setErrorMessage(`สต็อกข้าวเปลือกไม่พอ! ${currentPaddy.name} คงเหลือ ${currentPaddy.currentStock} กก. (ต้องการ ${paddyInputQty} กก.)`);
      return;
    }

    const res = executeRiceMilling({
      paddyItemId: currentPaddy.id,
      paddyLotNumber,
      paddyInputQty,
      milledRiceItemId: currentMilled.id,
      milledRiceLotNumber: milledLotNumber,
      milledRiceOutputQty: milledOutputQty,
      brokenRiceOutputQty: brokenRiceQty,
      riceBranOutputQty: riceBranQty,
      huskOutputQty: huskQty,
      colorSorterLossQty,
      operatorName: currentOperator,
      machineId: millingMachineId,
      date: millingDate,
      notes: `${millingNotes} (ความชื้น ${millingMoisture}%)`
    });

    if (res.success) {
      setSuccessMessage(res.message);
      const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      setMilledLotNumber(`LOT-MIL-${today}-${Math.floor(Math.random() * 89 + 10)}`);
      setTimeout(() => setSuccessMessage(null), 8000);
    } else {
      setErrorMessage(res.message);
    }
  };

  // Handlers for Color Sorting
  const handleApplySortPreset = (preset: typeof COLOR_SORTING_PRESETS[0]) => {
    setSelectedSortPreset(preset);
    setSortInputRiceId(preset.inputRiceId);
    setSortGradeAItemId(preset.outputGradeAId);
    setSortSecondaryItemId(preset.secondaryRiceId);
    setSortInputQty(preset.defaultInput);
    
    setSortGradeAOutputQty(Number(((preset.defaultInput * preset.expectedGradeAPct) / 100).toFixed(1)));
    setSortSecondaryOutputQty(Number(((preset.defaultInput * preset.expectedSecondaryPct) / 100).toFixed(1)));
    setSortRejectQty(Number(((preset.defaultInput * preset.expectedRejectPct) / 100).toFixed(1)));
    setSortMachineId(preset.machine);

    const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    setSortInputLotNumber(`LOT-SORT-IN-${today}`);
    setSortGradeALotNumber(`LOT-GRADEA-${today}`);
    setSortSecondaryLotNumber(`LOT-SORT-SEC-${today}`);
  };

  const handleSortInputQtyChange = (qty: number) => {
    setSortInputQty(qty);
    if (qty > 0) {
      setSortGradeAOutputQty(Number(((qty * selectedSortPreset.expectedGradeAPct) / 100).toFixed(1)));
      setSortSecondaryOutputQty(Number(((qty * selectedSortPreset.expectedSecondaryPct) / 100).toFixed(1)));
      setSortRejectQty(Number(((qty * selectedSortPreset.expectedRejectPct) / 100).toFixed(1)));
    }
  };

  const handleColorSortingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!currentSortInput || !currentSortGradeA) {
      setErrorMessage('กรุณาเลือกข้าวต้นทางที่นำมายิงสี และผลผลิตปลายทาง');
      return;
    }

    if (currentSortInput.currentStock < sortInputQty) {
      setErrorMessage(`สต็อกข้าวไม่พอสำหรับยิงสี! ${currentSortInput.name} คงเหลือ ${currentSortInput.currentStock} กก. (ต้องการ ${sortInputQty} กก.)`);
      return;
    }

    const res = executeColorSorting({
      inputRiceItemId: currentSortInput.id,
      inputRiceLotNumber: sortInputLotNumber,
      inputQty: sortInputQty,
      sortedGradeAItemId: currentSortGradeA.id,
      sortedGradeALotNumber: sortGradeALotNumber,
      sortedGradeAOutputQty: sortGradeAOutputQty,
      youngMilkRiceItemId: sortSecondaryItemId || undefined,
      youngMilkRiceLotNumber: sortSecondaryLotNumber,
      youngMilkRiceOutputQty: sortSecondaryOutputQty,
      rejectedDefectQty: sortRejectQty,
      operatorName: currentOperator,
      machineId: sortMachineId,
      date: sortDate,
      notes: sortNotes
    });

    if (res.success) {
      setSuccessMessage(res.message);
      const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      setSortGradeALotNumber(`LOT-GRADEA-${today}-${Math.floor(Math.random() * 89 + 10)}`);
      setSortSecondaryLotNumber(`LOT-SORT-SEC-${today}-${Math.floor(Math.random() * 89 + 10)}`);
      setTimeout(() => setSuccessMessage(null), 8000);
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* View Header */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#345333] text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0">
            🌾
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-[#1D1D1B]">
                03. แปรรูปข้าวอินทรีย์: โรงสีข้าว & เครื่องยิงสีคัดแยกเกรด
              </h2>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
              สีข้าว (Milling) ≠ ยิงสี (Optical Color Sorting) • แยกกระบวนการและคำนวณ Mass Balance ตรวจสอบย้อนกลับ 100%
            </p>
          </div>
        </div>

        {onOpenAddMaterial && (
          <button
            onClick={onOpenAddMaterial}
            className="px-3.5 py-2 bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider rounded cursor-pointer shadow-xs"
          >
            + เพิ่มพันธุ์ข้าวใหม่ [N]
          </button>
        )}
      </div>

      {/* Main Process Mode Selector: 2 Clear Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('milling')}
          className={`p-4 border-2 rounded text-left transition cursor-pointer flex items-start gap-3 shadow-xs ${
            activeTab === 'milling'
              ? 'bg-[#345333] text-white border-black ring-2 ring-black'
              : 'bg-white text-[#1D1D1B] border-black/30 hover:border-black'
          }`}
        >
          <Wheat className="w-6 h-6 flex-shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm uppercase">1. โรงสีข้าวเปลือก (Rice Milling Machine)</span>
              {activeTab === 'milling' && <span className="bg-white/20 text-[9px] font-bold px-1.5 py-0.2 rounded">ใช้งานอยู่</span>}
            </div>
            <p className={`text-xs mt-1 leading-relaxed ${activeTab === 'milling' ? 'text-green-100' : 'text-neutral-500'}`}>
              สีข้าวเปลือก → ข้าวสาร/ข้าวกล้อง + ข้าวหัก/ปลายข้าว (ส่งไปบดแป้ง) + รำข้าว + แกลบ (ความชื้นมาตรฐาน ≤ 14%)
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('color_sorting')}
          className={`p-4 border-2 rounded text-left transition cursor-pointer flex items-start gap-3 shadow-xs ${
            activeTab === 'color_sorting'
              ? 'bg-black text-white border-black ring-2 ring-black'
              : 'bg-white text-[#1D1D1B] border-black/30 hover:border-black'
          }`}
        >
          <Sparkles className="w-6 h-6 flex-shrink-0 mt-0.5 text-amber-400" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm uppercase">2. เครื่องยิงสีคัดเกรด (Color Sorter)</span>
              {activeTab === 'color_sorting' && <span className="bg-white/20 text-[9px] font-bold px-1.5 py-0.2 rounded">ใช้งานอยู่</span>}
            </div>
            <p className={`text-xs mt-1 leading-relaxed ${activeTab === 'color_sorting' ? 'text-neutral-200' : 'text-neutral-500'}`}>
              นำข้าวกล้อง/ข้าวสารมายิงสีด้วยเลเซอร์ CCD → คัดแยกสิ่งเจือปน เมล็ดด่างดำ เมล็ดเขียว/เมล็ดเสีย และคัดแยกเกรดข้าวคุณภาพสูง
            </p>
          </div>
        </button>
      </div>

      {/* Explanatory Banner */}
      <div className="bg-[#FDFCF8] border border-amber-300 p-3 rounded flex items-center gap-2.5 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-700 flex-shrink-0" />
        <div>
          <b>หลักการทำงานตามข้อกำหนดโรงงานอินทรีย์:</b> {activeTab === 'milling' ? (
            <span>"สีข้าวเปลือกหอมมะลิ 105 จะได้ข้าวสารมะลิ 105 และข้าวหัก/ปลายข้าว (นำไปเป็นวัตถุดิบบดแป้งพาสต้าต่อได้) โดยความชื้นข้าวต้องไม่เกิน 14%"</span>
          ) : (
            <span>"กระบวนการยิงสี (Optical Color Sorting) เป็นการคัดแยกเมล็ดข้าวด้วยระบบกล้องและเลเซอร์ เพื่อคัดเมล็ดด่างดำ เมล็ดเขียว เมล็ดลาย หรือสิ่งเจือปนออก และคัดแยกเกรดตามมาตรฐาน (ยิงสี ≠ สีข้าว)"</span>
          )}
        </div>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-[#E8F5E9] border-2 border-[#2E7D32] text-[#2E7D32] flex items-center gap-3 shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5 text-[#2E7D32] flex-shrink-0" />
            <p className="text-sm font-black uppercase tracking-wide">{successMessage}</p>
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

      {/* -------------------------------------------------------------------------------- */}
      {/* VIEW 1: RICE MILLING (โรงสีข้าวเปลือก) */}
      {/* -------------------------------------------------------------------------------- */}
      {activeTab === 'milling' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Paddy Stock Overview & Milling Guidelines (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Current Silo Stock Status */}
            <div className="bg-[#345333] text-white border-2 border-black p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-green-200">
                  สต็อกข้าวเปลือกในไซโล (Paddy Silo Stock)
                </span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">
                  ความชื้นมาตรฐาน &le; 14%
                </span>
              </div>

              <div className="space-y-2">
                {paddyItems.map((pad) => (
                  <div key={pad.id} className="flex justify-between items-center bg-black/20 p-2.5 border border-white/10">
                    <div>
                      <span className="text-xs font-bold block">{pad.name}</span>
                      <span className="text-[9px] text-neutral-300 font-mono">{pad.code} • {pad.storageLocation}</span>
                    </div>
                    <span className="font-mono font-black text-sm text-green-300">
                      {pad.currentStock.toLocaleString()} กก.
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quality Standard Note */}
            <div className="bg-white border-2 border-black p-4 shadow-sm space-y-2 text-xs">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-50 block">
                เกณฑ์ควบคุมคุณภาพการสีข้าว (Quality Standard)
              </span>
              <ul className="space-y-1.5 text-neutral-600 font-bold text-[11px] list-disc list-inside">
                <li>ควบคุมความชื้นข้าวเปลือกก่อนสี &le; 14.0% เพื่อลดอัตราเมล็ดหัก</li>
                <li>ข้าวหักและปลายข้าวจะถูกตัดเข้าสู่แผนกผลิตแป้งข้าวอินทรีย์โดยอัตโนมัติ</li>
                <li>รำข้าวและแกลบจะถูกแยกเก็บเพื่อจำหน่ายเป็นผลพลอยได้ (By-Products)</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Rice Milling Form & Balance Calculator (7 Cols) */}
          <div className="lg:col-span-7">
            <form onSubmit={handleMillingSubmit} className="bg-white border-2 border-black p-5 sm:p-6 shadow-sm space-y-5">
              <div className="border-b-2 border-black pb-3 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] text-[#345333] block">
                    บันทึกการเดินเครื่องโรงสีข้าวเปลือก
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#1D1D1B] mt-0.5">
                    คำนวณ Mass Balance & Yield โรงสี
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase text-neutral-400 block">% Yield ข้าวสาร</span>
                  <span className="text-xl font-black font-mono text-[#345333]">{millingYieldPct}%</span>
                </div>
              </div>

              {/* Step 1: Input Paddy Setup */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                  <Wheat className="w-4 h-4 text-[#345333]" />
                  <span>1. ข้าวเปลือกต้นทาง (Inward Paddy Source)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      เลือกชนิดข้าวเปลือก <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedPaddyId}
                      onChange={(e) => setSelectedPaddyId(e.target.value)}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    >
                      {paddyItems.map((pad) => (
                        <option key={pad.id} value={pad.id}>
                          {pad.name} (คงเหลือ {pad.currentStock} กก.)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ปริมาณข้าวเปลือกที่ป้อนเข้า (กก.) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      required
                      value={paddyInputQty}
                      onChange={(e) => handlePaddyInputQtyChange(Number(e.target.value))}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      Lot No. ข้าวเปลือก <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={paddyLotNumber}
                      onChange={(e) => setPaddyLotNumber(e.target.value)}
                      className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ความชื้นข้าวเปลือก (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={millingMoisture}
                      onChange={(e) => setMillingMoisture(Number(e.target.value))}
                      className={`w-full bg-[#F9F9F4] border px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none ${
                        millingMoisture > 14 ? 'border-red-500 bg-red-50' : 'border-black/40'
                      }`}
                    />
                    {millingMoisture > 14 && (
                      <span className="text-[9px] text-red-600 font-bold block mt-0.5">⚠️ เกินเกณฑ์ 14%</span>
                    )}
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      วันที่ดำเนินการสีข้าว
                    </label>
                    <input
                      type="date"
                      required
                      value={millingDate}
                      onChange={(e) => setMillingDate(e.target.value)}
                      className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Output Milled Rice & By-Products */}
              <div className="space-y-3 pt-2 border-t border-black/20">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                  <Wheat className="w-4 h-4 text-[#345333]" />
                  <span>2. ผลผลิตข้าวสาร & ข้าวหัก/ปลายข้าว/รำข้าว (Outputs & By-Products)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ชนิดข้าวสาร/ข้าวกล้องที่ได้ <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedMilledId}
                      onChange={(e) => setSelectedMilledId(e.target.value)}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    >
                      {milledItems.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ออก Lot No. ข้าวสารใหม่ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={milledLotNumber}
                      onChange={(e) => setMilledLotNumber(e.target.value)}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Grid of Output Quantities */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#F9F9F4] p-3 border-2 border-black">
                  <div>
                    <label className="text-[10px] font-black uppercase text-[#2E7D32] block mb-1">
                      ① ข้าวสาร/ข้าวกล้อง (กก.) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={milledOutputQty}
                      onChange={(e) => setMilledOutputQty(Number(e.target.value))}
                      className="w-full bg-white border-2 border-[#2E7D32] px-2.5 py-1.5 text-sm font-black font-mono text-[#2E7D32] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-neutral-700 block mb-1">
                      ② ข้าวหัก/ปลายข้าว (กก.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={brokenRiceQty}
                      onChange={(e) => setBrokenRiceQty(Number(e.target.value))}
                      className="w-full bg-white border border-black/40 px-2.5 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                    />
                    <span className="text-[9px] text-neutral-400 font-bold block mt-0.5">นำไปบดแป้งพาสต้า</span>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-neutral-700 block mb-1">
                      ③ รำข้าวอินทรีย์ (กก.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={riceBranQty}
                      onChange={(e) => setRiceBranQty(Number(e.target.value))}
                      className="w-full bg-white border border-black/40 px-2.5 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-neutral-700 block mb-1">
                      ④ แกลบข้าว (Husk) (กก.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={huskQty}
                      onChange={(e) => setHuskQty(Number(e.target.value))}
                      className="w-full bg-white border border-black/40 px-2.5 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-red-700 block mb-1">
                      ⑤ สิ่งเจือปน/สูญเสีย (กก.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={colorSorterLossQty}
                      onChange={(e) => setColorSorterLossQty(Number(e.target.value))}
                      className="w-full bg-white border border-red-400 px-2.5 py-1.5 text-xs font-bold font-mono text-red-800 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <span className="text-[10px] font-bold text-neutral-500">รวมผลผลิตสุทธิ:</span>
                    <span className={`font-mono font-black text-sm ${totalSumMillingOutput === paddyInputQty ? 'text-[#345333]' : 'text-neutral-800'}`}>
                      {totalSumMillingOutput} / {paddyInputQty} กก.
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 3: Machine & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    เครื่องจักรโรงสี
                  </label>
                  <input
                    type="text"
                    value={millingMachineId}
                    onChange={(e) => setMillingMachineId(e.target.value)}
                    className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    บันทึกการทำงาน
                  </label>
                  <input
                    type="text"
                    value={millingNotes}
                    onChange={(e) => setMillingNotes(e.target.value)}
                    className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-neutral-500">ผู้ดำเนินการ: </span>
                  <span className="font-black text-[#1D1D1B]">{currentOperator}</span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 bg-[#345333] hover:bg-[#284127] text-white font-black text-xs uppercase tracking-wider rounded border-2 border-black cursor-pointer shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ยืนยันบันทึกผลการสีข้าวเปลือก [Enter]</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------------------------- */}
      {/* VIEW 2: OPTICAL COLOR SORTING (เครื่องยิงสีคัดเกรด) */}
      {/* -------------------------------------------------------------------------------- */}
      {activeTab === 'color_sorting' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Preset Selector & Sortable Stock (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border-2 border-black p-4 shadow-sm space-y-3">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] text-neutral-500 block">
                สูตรการยิงสีคัดเกรด (Color Sorting Profiles)
              </span>
              
              <div className="space-y-2">
                {COLOR_SORTING_PRESETS.map((p) => {
                  const isSelected = selectedSortPreset.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleApplySortPreset(p)}
                      className={`w-full text-left p-3 border-2 transition-all cursor-pointer rounded-none flex items-start justify-between ${
                        isSelected
                          ? 'border-black bg-neutral-900 text-white ring-2 ring-black'
                          : 'border-black/20 hover:border-black bg-white'
                      }`}
                    >
                      <div>
                        <h4 className={`text-xs font-black ${isSelected ? 'text-white' : 'text-[#1D1D1B]'}`}>{p.title}</h4>
                        <p className={`text-[10px] font-bold mt-1 ${isSelected ? 'text-neutral-300' : 'text-neutral-500'}`}>
                          Yield เกรด A: ~{p.expectedGradeAPct}% • เกรดรอง: ~{p.expectedSecondaryPct}% • คัดทิ้ง: ~{p.expectedRejectPct}%
                        </p>
                      </div>
                      {isSelected && <span className="text-xs font-black text-amber-400">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Sortable Stock */}
            <div className="bg-neutral-900 text-white border-2 border-black p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                  สต็อกข้าวที่สามารถนำมายิงสีได้ (Sortable Rice Stock)
                </span>
              </div>

              <div className="space-y-2">
                {sortableRiceItems.slice(0, 4).map((r) => (
                  <div key={r.id} className="flex justify-between items-center bg-white/10 p-2 border border-white/10">
                    <div>
                      <span className="text-xs font-bold block">{r.name}</span>
                      <span className="text-[9px] text-neutral-400 font-mono">{r.code}</span>
                    </div>
                    <span className="font-mono font-black text-sm text-amber-300">
                      {r.currentStock.toLocaleString()} {r.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Color Sorting Form (7 Cols) */}
          <div className="lg:col-span-7">
            <form onSubmit={handleColorSortingSubmit} className="bg-white border-2 border-black p-5 sm:p-6 shadow-sm space-y-5">
              <div className="border-b-2 border-black pb-3 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] text-neutral-600 block">
                    บันทึกการเดินเครื่องยิงสีออปติคอล (Laser & CCD)
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#1D1D1B] mt-0.5">
                    คัดแยกคุณภาพ & เมล็ดข้าวเกรด A
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase text-neutral-400 block">% Yield คุณภาพรวม</span>
                  <span className="text-xl font-black font-mono text-emerald-700">{sortYieldPct}%</span>
                </div>
              </div>

              {/* Step 1: Input Rice for Sorting */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>1. ข้าวต้นทางที่ป้อนเข้าเครื่องยิงสี (Input Rice)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      เลือกข้าวต้นทางที่จะนำมายิงสี <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={sortInputRiceId}
                      onChange={(e) => setSortInputRiceId(e.target.value)}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    >
                      {sortableRiceItems.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} (คงเหลือ {r.currentStock} {r.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ปริมาณที่ป้อนเข้าเครื่องยิงสี (กก.) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      required
                      value={sortInputQty}
                      onChange={(e) => handleSortInputQtyChange(Number(e.target.value))}
                      className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      Lot No. ข้าวต้นทาง <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={sortInputLotNumber}
                      onChange={(e) => setSortInputLotNumber(e.target.value)}
                      className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      วันที่ดำเนินการยิงสี
                    </label>
                    <input
                      type="date"
                      required
                      value={sortDate}
                      onChange={(e) => setSortDate(e.target.value)}
                      className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Output Grade A & Secondary Sorted Rice */}
              <div className="space-y-3 pt-2 border-t border-black/20">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>2. ผลผลิตที่ได้จากการยิงสี (Sorted Outputs)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-emerald-50 border-2 border-emerald-600 p-3 rounded space-y-2">
                    <span className="text-xs font-black text-emerald-950 block">
                      🌾 ข้าวผ่านการยิงสีคัดเกรด A (Pass Chute)
                    </span>
                    <select
                      value={sortGradeAItemId}
                      onChange={(e) => setSortGradeAItemId(e.target.value)}
                      className="w-full bg-white border border-emerald-600 px-2 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    >
                      {milledItems.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[9px] font-bold text-neutral-600 block">ปริมาณ (กก.)</label>
                        <input
                          type="number"
                          step="any"
                          required
                          value={sortGradeAOutputQty}
                          onChange={(e) => setSortGradeAOutputQty(Number(e.target.value))}
                          className="w-full bg-white border border-emerald-600 px-2 py-1 text-xs font-mono font-black text-emerald-800"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-neutral-600 block">ออก Lot No.</label>
                        <input
                          type="text"
                          required
                          value={sortGradeALotNumber}
                          onChange={(e) => setSortGradeALotNumber(e.target.value)}
                          className="w-full bg-white border border-emerald-600 px-2 py-1 text-[10px] font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-50 border-2 border-amber-500 p-3 rounded space-y-2">
                    <span className="text-xs font-black text-amber-950 block">
                      ✨ ข้าวคัดแยกเกรดรอง / คัดแยกพิเศษ (Secondary Chute)
                    </span>
                    <select
                      value={sortSecondaryItemId}
                      onChange={(e) => setSortSecondaryItemId(e.target.value)}
                      className="w-full bg-white border border-amber-500 px-2 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    >
                      {items.filter((i) => i.subCategory === 'rice_milled' || i.category === 'rice').map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[9px] font-bold text-neutral-600 block">ปริมาณ (กก.)</label>
                        <input
                          type="number"
                          step="any"
                          value={sortSecondaryOutputQty}
                          onChange={(e) => setSortSecondaryOutputQty(Number(e.target.value))}
                          className="w-full bg-white border border-amber-500 px-2 py-1 text-xs font-mono font-black text-amber-800"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-neutral-600 block">ออก Lot No.</label>
                        <input
                          type="text"
                          required
                          value={sortSecondaryLotNumber}
                          onChange={(e) => setSortSecondaryLotNumber(e.target.value)}
                          className="w-full bg-white border border-amber-500 px-2 py-1 text-[10px] font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reject Defect loss */}
                <div className="bg-[#F9F9F4] p-3 border border-black/30 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-black text-red-700 block">
                      เมล็ดด่างดำ / เมล็ดเขียว / เมล็ดเสียคัดทิ้ง (Reject Defect)
                    </span>
                    <span className="text-[10px] text-neutral-500">คัดแยกออกจากกระบวนการด้วยระบบลมเป่ายิงสีความเร็วสูง</span>
                  </div>
                  <div className="w-32">
                    <input
                      type="number"
                      step="any"
                      value={sortRejectQty}
                      onChange={(e) => setSortRejectQty(Number(e.target.value))}
                      className="w-full bg-white border border-red-400 px-2 py-1 text-xs font-mono font-bold text-red-700 text-right"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Sorter Machine & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    เครื่องยิงสีออปติคอล (Sorter Model)
                  </label>
                  <input
                    type="text"
                    value={sortMachineId}
                    onChange={(e) => setSortMachineId(e.target.value)}
                    className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase block mb-1">
                    บันทึกการทำงาน / คุณภาพการคัด
                  </label>
                  <input
                    type="text"
                    value={sortNotes}
                    onChange={(e) => setSortNotes(e.target.value)}
                    className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-neutral-500">ผู้ดำเนินการ: </span>
                  <span className="font-black text-[#1D1D1B]">{currentOperator}</span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-wider rounded border-2 border-black cursor-pointer shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4 text-amber-400" />
                  <span>ยืนยันบันทึกผลการยิงสีคัดเกรด [Enter]</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History of Rice Milling Records */}
      {activeTab === 'milling' && (
        <div className="bg-white border-2 border-black shadow-sm mt-6">
          <div className="p-4 border-b-2 border-black bg-[#FDFCF8] flex justify-between items-center">
            <div>
              <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-sm sm:text-base">
                ประวัติการสีข้าวเปลือก (Rice Milling Log)
              </h3>
              <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-0.5">
                Traceability records: Paddy Lot → Milled Rice & By-Products
              </p>
            </div>
            <span className="text-xs font-mono font-black bg-[#345333] text-white px-2 py-0.5 rounded">
              {riceMillingRecords.length} แบตช์
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1D1D1B] text-white text-[10px] uppercase font-bold tracking-widest">
                <tr>
                  <th className="px-3.5 py-2.5">วันที่ / Batch No.</th>
                  <th className="px-3.5 py-2.5">ข้าวเปลือกต้นทาง (Input Lot)</th>
                  <th className="px-3.5 py-2.5">ข้าวสาร/ข้าวกล้อง (Output Lot)</th>
                  <th className="px-3.5 py-2.5 text-right">ป้อนเข้า</th>
                  <th className="px-3.5 py-2.5 text-right">ได้ข้าวสาร</th>
                  <th className="px-3.5 py-2.5 text-right">ข้าวหัก (ไปบดแป้ง)</th>
                  <th className="px-3.5 py-2.5 text-right">รำข้าว</th>
                  <th className="px-3.5 py-2.5 text-right">% Yield</th>
                  <th className="px-3.5 py-2.5">ผู้ควบคุม / เครื่องจักร</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B]">
                {riceMillingRecords.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-neutral-400 font-bold">
                      ยังไม่มีประวัติการสีข้าวเปลือกในระบบ (พร้อมสำหรับการบันทึกการสีข้าวจริง)
                    </td>
                  </tr>
                ) : (
                  riceMillingRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F9F9F4] transition">
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block">{rec.date}</span>
                        <span className="font-mono text-[10px] text-neutral-500">{rec.batchNo}</span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block">{rec.paddyItemName}</span>
                        <span className="font-mono text-[10px] text-[#345333] font-bold">{rec.paddyLotNumber}</span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block text-[#2E7D32]">{rec.milledRiceItemName}</span>
                        <span className="font-mono text-[10px] text-neutral-600 font-bold">{rec.milledRiceLotNumber}</span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-bold">
                        {rec.paddyInputQty} กก.
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-black text-[#2E7D32]">
                        {rec.milledRiceOutputQty} กก.
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-neutral-600">
                        {rec.brokenRiceOutputQty} กก.
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-neutral-600">
                        {rec.riceBranOutputQty} กก.
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-black text-[#345333]">
                        {rec.yieldPercentage}%
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block text-xs">{rec.operator}</span>
                        <span className="text-[10px] text-neutral-500 truncate block max-w-[160px]">{rec.machineId}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* History of Color Sorting Records */}
      {activeTab === 'color_sorting' && (
        <div className="bg-white border-2 border-black shadow-sm mt-6">
          <div className="p-4 border-b-2 border-black bg-[#FDFCF8] flex justify-between items-center">
            <div>
              <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-sm sm:text-base">
                ประวัติการยิงสีคัดเกรด (Color Sorting Log)
              </h3>
              <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-0.5">
                Laser & CCD Optical color sorting records
              </p>
            </div>
            <span className="text-xs font-mono font-black bg-black text-white px-2 py-0.5 rounded">
              {colorSortingRecords.length} แบตช์
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1D1D1B] text-white text-[10px] uppercase font-bold tracking-widest">
                <tr>
                  <th className="px-3.5 py-2.5">วันที่ / Batch No.</th>
                  <th className="px-3.5 py-2.5">ข้าวต้นทางยิงสี (Input Lot)</th>
                  <th className="px-3.5 py-2.5">ข้าวเกรด A (Output Lot)</th>
                  <th className="px-3.5 py-2.5">ข้าวเกรดรอง/คัดแยก (Secondary Lot)</th>
                  <th className="px-3.5 py-2.5 text-right">ป้อนเข้า</th>
                  <th className="px-3.5 py-2.5 text-right">ได้เกรด A</th>
                  <th className="px-3.5 py-2.5 text-right">ได้เกรดรอง</th>
                  <th className="px-3.5 py-2.5 text-right">เมล็ดเสียคัดทิ้ง</th>
                  <th className="px-3.5 py-2.5 text-right">% Yield</th>
                  <th className="px-3.5 py-2.5">ผู้ควบคุม / เครื่องจักร</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B]">
                {colorSortingRecords.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-neutral-400 font-bold">
                      ยังไม่มีประวัติการยิงสีคัดเกรดข้าวในระบบ (พร้อมสำหรับการบันทึกการยิงสีจริง)
                    </td>
                  </tr>
                ) : (
                  colorSortingRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F9F9F4] transition">
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block">{rec.date}</span>
                        <span className="font-mono text-[10px] text-neutral-500">{rec.batchNo}</span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block">{rec.inputRiceItemName}</span>
                        <span className="font-mono text-[10px] text-neutral-600 font-bold">{rec.inputRiceLotNumber}</span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block text-emerald-700">{rec.sortedGradeAItemName}</span>
                        <span className="font-mono text-[10px] text-emerald-800 font-bold">{rec.sortedGradeALotNumber}</span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block text-amber-700">{rec.youngMilkRiceItemName || 'เกรดรอง/พิเศษ'}</span>
                        <span className="font-mono text-[10px] text-amber-800 font-bold">{rec.youngMilkRiceLotNumber || '-'}</span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-bold">
                        {rec.inputQty} {rec.inputUnit}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-black text-emerald-700">
                        {rec.sortedGradeAOutputQty} {rec.inputUnit}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-black text-amber-700">
                        {rec.youngMilkRiceOutputQty} {rec.inputUnit}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-red-600">
                        {rec.rejectedDefectQty} {rec.inputUnit}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-black text-[#345333]">
                        {rec.yieldPercentage}%
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-bold block text-xs">{rec.operator}</span>
                        <span className="text-[10px] text-neutral-500 truncate block max-w-[160px]">{rec.machineId}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

