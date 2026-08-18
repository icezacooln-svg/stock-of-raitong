import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { 
  Wheat, 
  CheckCircle2, 
  AlertTriangle, 
  History, 
  Scale
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MillingViewProps {
  onOpenAddMaterial?: () => void;
}

export const MillingView: React.FC<MillingViewProps> = ({ onOpenAddMaterial }) => {
  const { items, executeMilling, millingRecords, currentOperator } = useStock();

  // Preset quick milling setups for the organic factory
  const MILLING_PRESETS = [
    {
      id: 'pre-kale',
      title: '🥬 ผักเคลสด → ผงเคลสกัดเย็น 120 Mesh',
      desc: 'ล้าง อบลมร้อนอุณหภูมิต่ำ 45°C บดละเอียด 120 Mesh',
      inputId: 'raw-5', // ผักเคล
      outputId: 'proc-4', // ผงเคล
      defaultInputQty: 100,
      standardYieldPercent: 8.5,
      machine: 'Dehydrator-01 + Ultra-Fine Pin Mill Food Grade'
    },
    {
      id: 'pre-banana',
      title: '🍌 กล้วยน้ำว้าดิบ → แป้งกล้วยต้านแป้ง (Resistant Starch)',
      desc: 'ปอกเปลือก สไลซ์บาง อบลมร้อน บดผง Resistant Starch',
      inputId: 'raw-4', // กล้วยดิบ
      outputId: 'proc-3', // แป้งกล้วย
      defaultInputQty: 200,
      standardYieldPercent: 25.0,
      machine: 'Slicer-02 + Turbo Mill 100 Stainless'
    },
    {
      id: 'pre-beet',
      title: '🍠 บีทรูทสด → ผงบีทรูทสีธรรมชาติ',
      desc: 'ขูดผิว สไลซ์ อบแห้ง บดผงละเอียด รักษาสารเบทาเลน',
      inputId: 'raw-6', // บีทรูท
      outputId: 'proc-5', // ผงบีทรูท
      defaultInputQty: 100,
      standardYieldPercent: 11.0,
      machine: 'Dehydrator-02 + Hammer Mill 100 Mesh'
    },
    {
      id: 'pre-rice43',
      title: '🌾 ข้าวกล้อง กข43 → แป้งข้าวกล้องเบสพาสต้า',
      desc: 'โม่หินสแตนเลสรอบช้า ไม่เกิดความร้อนสะสม ไร้กลูเตน',
      inputId: 'raw-3', // ข้าวกล้อง กข43
      outputId: 'proc-2', // แป้งข้าวกล้อง
      defaultInputQty: 200,
      standardYieldPercent: 97.0,
      machine: 'Stone Mill System Air Classifier'
    },
    {
      id: 'pre-riceberry',
      title: '🌾 ข้าวไรซ์เบอร์รี่ → แป้งข้าวไรซ์เบอร์รี่',
      desc: 'บดข้าวไรซ์เบอร์รี่อินทรีย์ 100 Mesh สีม่วงเข้ม แอนโทไซยานินสูง',
      inputId: 'raw-2', // ข้าวไรซ์เบอร์รี่
      outputId: 'proc-1', // แป้งไรซ์เบอร์รี่
      defaultInputQty: 200,
      standardYieldPercent: 96.5,
      machine: 'Stone Mill System Air Classifier'
    }
  ];

  const [selectedPreset, setSelectedPreset] = useState(MILLING_PRESETS[0]);
  const [inputQty, setInputQty] = useState<number>(100);
  const [actualOutputQty, setActualOutputQty] = useState<number>(8.5);
  const [machineId, setMachineId] = useState<string>(MILLING_PRESETS[0].machine);
  const [notes, setNotes] = useState<string>('ผ่านการคัดแยกสิ่งแปลกปลอมและตรวจวัดความชื้นก่อนบด');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputItem = items.find((i) => i.id === selectedPreset.inputId);
  const outputItem = items.find((i) => i.id === selectedPreset.outputId);

  const handleSelectPreset = (preset: typeof MILLING_PRESETS[0]) => {
    setSelectedPreset(preset);
    setInputQty(preset.defaultInputQty);
    const expectedOutput = Number(((preset.defaultInputQty * preset.standardYieldPercent) / 100).toFixed(2));
    setActualOutputQty(expectedOutput);
    setMachineId(preset.machine);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleInputQtyChange = (qty: number) => {
    setInputQty(qty);
    const expected = Number(((qty * selectedPreset.standardYieldPercent) / 100).toFixed(2));
    setActualOutputQty(expected);
  };

  const currentYield = inputQty > 0 ? Number(((actualOutputQty / inputQty) * 100).toFixed(2)) : 0;
  const wasteLoss = Number(Math.max(0, inputQty - actualOutputQty).toFixed(2));
  const isYieldAcceptable = currentYield >= selectedPreset.standardYieldPercent * 0.85;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!inputItem || !outputItem) return;

    if (inputItem.currentStock < inputQty) {
      setErrorMessage(`สต็อกวัตถุดิบไม่พอ! ${inputItem.name} มีคงเหลือ ${inputItem.currentStock} ${inputItem.unit} (ต้องการเบิก ${inputQty} ${inputItem.unit})`);
      return;
    }

    const res = executeMilling({
      inputItemId: inputItem.id,
      inputQty,
      outputItemId: outputItem.id,
      actualOutputQty,
      operatorName: currentOperator,
      machineId,
      notes
    });

    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => setSuccessMessage(null), 7000);
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* View Header */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0">
            ⚙
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-[#1D1D1B]">
              02. โรงบดแป้งอินทรีย์ & อบลมร้อน (Milling)
            </h2>
            <p className="text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
              Transform Raw Organic Crops into Fine Powder (120 Mesh) & Yield Tracking
            </p>
          </div>
        </div>

        {onOpenAddMaterial && (
          <button
            onClick={onOpenAddMaterial}
            className="px-3.5 py-2 bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider rounded cursor-pointer shadow-xs"
          >
            + เพิ่มวัตถุดิบ/แป้งใหม่ [N]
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
            className="p-4 bg-[#FFEBEE] border-2 border-[#FF5252] text-[#FF5252] flex items-center gap-3 shadow-sm"
          >
            <AlertTriangle className="w-5 h-5 text-[#FF5252] flex-shrink-0" />
            <p className="text-sm font-black uppercase tracking-wide">{errorMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Preset Selector (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border-2 border-black p-5 shadow-sm space-y-3">
            <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 block">
              Milling Recipe Presets
            </span>
            <div className="space-y-2.5">
              {MILLING_PRESETS.map((p) => {
                const isSelected = selectedPreset.id === p.id;
                const srcItem = items.find((i) => i.id === p.inputId);
                const hasStock = (srcItem?.currentStock || 0) >= p.defaultInputQty;

                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p)}
                    className={`w-full text-left p-3.5 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#F2F2EB] border-black ring-2 ring-black ring-offset-1'
                        : 'bg-white border-black/20 hover:border-black'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-black uppercase text-[#1D1D1B]">
                        {p.title}
                      </h4>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-black text-white rounded whitespace-nowrap">
                        Yield {p.standardYieldPercent}%
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 font-bold mt-1">{p.desc}</p>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] border-t border-black/10 pt-2 font-bold">
                      <span className="text-neutral-500">
                        Raw Stock: <b className={hasStock ? 'text-[#2E7D32]' : 'text-[#FF5252]'}>{srcItem?.currentStock || 0} {srcItem?.unit}</b>
                      </span>
                      <span className="text-xs font-black uppercase text-[#345333]">Select →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Execution Form & Realtime Yield Calculator (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <form onSubmit={handleSubmit} className="bg-white border-2 border-black p-6 shadow-sm space-y-4">
            <div className="border-b-2 border-black pb-3">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40">
                Milling Execution Order
              </span>
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-[#1D1D1B] mt-0.5">
                {selectedPreset.title}
              </h3>
            </div>

            {/* Input vs Output Visual Workflow Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-[#F9F9F4] border-2 border-black">
              {/* Input Item */}
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
                  Input Raw Crop
                </span>
                <p className="text-xs font-black uppercase text-[#1D1D1B]">{inputItem?.name}</p>
                <p className="text-[11px] font-bold text-[#2E7D32]">
                  Available: {inputItem?.currentStock} {inputItem?.unit}
                </p>
              </div>

              {/* Output Item */}
              <div className="space-y-1 sm:border-l-2 sm:border-black/10 sm:pl-3">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#345333]">
                  Output Flour / Powder
                </span>
                <p className="text-xs font-black uppercase text-[#1D1D1B]">{outputItem?.name}</p>
                <p className="text-[11px] font-bold text-neutral-500">
                  Current: {outputItem?.currentStock} {outputItem?.unit}
                </p>
              </div>
            </div>

            {/* Input & Output Quantities */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                  1. Raw Weight to Issue ({inputItem?.unit}) *
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={inputQty}
                  onChange={(e) => handleInputQtyChange(Number(e.target.value))}
                  className="w-full bg-[#F9F9F4] border-2 border-black rounded px-4 py-2 text-base font-black text-[#1D1D1B] focus:bg-white focus:outline-none font-mono"
                />
                <span className="text-[10px] font-bold text-neutral-500 mt-1 block uppercase">
                  Deducts from Raw Stock Silo
                </span>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                  2. Powder Output Obtained ({outputItem?.unit}) *
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  required
                  value={actualOutputQty}
                  onChange={(e) => setActualOutputQty(Number(e.target.value))}
                  className="w-full bg-[#F9F9F4] border-2 border-black rounded px-4 py-2 text-base font-black text-[#345333] focus:bg-white focus:outline-none font-mono"
                />
                <span className="text-[10px] font-bold text-neutral-500 mt-1 block uppercase">
                  Adds to Intermediate Stock
                </span>
              </div>
            </div>

            {/* Real-time Yield & Waste Analysis Widget */}
            <div className="p-4 bg-[#F2F2EB] border-2 border-black space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-[#1D1D1B] flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-[#345333]" />
                  Milling Yield Analysis
                </span>
                <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${
                  isYieldAcceptable ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#2E7D32]' : 'bg-[#FFEBEE] text-[#FF5252] border border-[#FF5252]'
                }`}>
                  Actual Yield: {currentYield}%
                </span>
              </div>

              {/* Visual Yield Bar */}
              <div className="space-y-1">
                <div className="w-full h-3 bg-white border-2 border-black rounded-none overflow-hidden flex">
                  <div
                    className="h-full bg-black transition-all duration-300"
                    style={{ width: `${Math.min(100, currentYield)}%` }}
                    title={`Flour output ${actualOutputQty} kg`}
                  />
                  <div
                    className="h-full bg-neutral-300 transition-all duration-300"
                    style={{ width: `${Math.max(0, 100 - currentYield)}%` }}
                    title={`Loss/Evaporation ${wasteLoss} kg`}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-bold text-neutral-600">
                  <span>Fine Flour Yield: <b className="text-[#1D1D1B]">{actualOutputQty} {outputItem?.unit}</b></span>
                  <span>Evaporation Loss / Husk: <b className="text-neutral-900">{wasteLoss} {inputItem?.unit}</b></span>
                </div>
              </div>
            </div>

            {/* Machine & Operator Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                  Milling Machine / Chamber
                </label>
                <input
                  type="text"
                  value={machineId}
                  onChange={(e) => setMachineId(e.target.value)}
                  className="w-full bg-[#F9F9F4] border-2 border-black rounded px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                  Operator On Duty
                </label>
                <div className="bg-[#F2F2EB] border-2 border-black rounded px-3 py-2 text-xs text-[#1D1D1B] font-black">
                  {currentOperator}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                Process Notes & QC Check
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[#F9F9F4] border-2 border-black rounded px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-[0.15em] rounded transition cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              <Wheat className="w-4 h-4" />
              <span>Execute Milling & Deduct Raw Crop</span>
            </button>
          </form>

          {/* Past Milling History Table */}
          <div className="bg-white border-2 border-black p-5 shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-3 flex items-center gap-1.5">
              <History className="w-4 h-4 text-black" />
              <span>Recent Milling Audit Logs</span>
            </h3>
            <div className="space-y-2">
              {millingRecords.length === 0 ? (
                <div className="p-6 text-center text-neutral-400 font-bold text-xs bg-[#FDFCF8] border border-dashed border-black/20 rounded">
                  ยังไม่มีประวัติการบดแป้งในระบบ (พร้อมสำหรับการเริ่มบดแป้งจริง)
                </div>
              ) : (
                millingRecords.slice(0, 5).map((rec) => (
                  <div key={rec.id} className="p-3 bg-[#FDFCF8] border-2 border-black/10 text-xs space-y-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-black text-[#1D1D1B] uppercase">{rec.batchNo}</span>
                        <p className="text-[11px] text-neutral-600 font-bold">
                          {rec.inputItemName} ({rec.inputQty} {rec.inputUnit}) → <b className="text-[#345333]">{rec.outputItemName} ({rec.actualOutputQty} {rec.outputUnit})</b>
                        </p>
                      </div>
                      <span className="font-mono font-black px-2 py-0.5 rounded bg-[#E8F5E9] text-[#2E7D32] border border-[#2E7D32]">
                        Yield {rec.yieldPercentage}%
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-neutral-400 border-t border-black/10 pt-1 font-mono">
                      <span>{rec.machineId} • โดย {rec.operator}</span>
                      <span>{rec.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
