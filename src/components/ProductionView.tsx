import React, { useState, useEffect } from 'react';
import { useStock } from '../context/StockContext';
import { ProductionRecipe, CustomRecipeIngredient, StockItem } from '../types';
import { 
  Utensils, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  Calendar, 
  Layers, 
  Package, 
  ShieldCheck,
  Sparkles,
  Sliders,
  History
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

interface ProductionViewProps {
  onOpenAddMaterial?: () => void;
}

export const ProductionView: React.FC<ProductionViewProps> = ({ onOpenAddMaterial }) => {
  const { recipes, items, executeProduction, currentOperator, movements } = useStock();

  // Flours and Powders available for formulation
  const availableFlourIngredients = items.filter(
    (i) => i.category === 'processed_intermediate' || (i.category === 'raw_material' && i.subCategory === 'herb')
  );

  // Bulk Pasta Items (Finished goods target)
  const bulkPastaItems = items.filter(
    (i) => i.category === 'finished_good' || i.subCategory === 'pasta_bulk'
  );

  const [selectedRecipe, setSelectedRecipe] = useState<ProductionRecipe | null>(recipes[0] || null);
  const [selectedOutputItemId, setSelectedOutputItemId] = useState<string>(
    recipes[0]?.outputItemId || bulkPastaItems[0]?.id || ''
  );
  const [outputQty, setOutputQty] = useState<number>(100); // 100 kg Bulk
  
  // Custom Dynamic Ingredients for this batch
  const [customIngredients, setCustomIngredients] = useState<CustomRecipeIngredient[]>([]);

  // Batch details
  const [batchLotNumber, setBatchLotNumber] = useState<string>('');
  const [referenceCode, setReferenceCode] = useState<string>('');
  const [productionDate, setProductionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [issueDate, setIssueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('ไลน์ผสมสุญญากาศ -0.8 bar รีดเกลียว อบลมร้อนอุณหภูมิต่ำ 42°C เป็นเวลา 16 ชั่วโมง');
  
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize ingredients from selected recipe
  useEffect(() => {
    if (selectedRecipe) {
      setSelectedOutputItemId(selectedRecipe.outputItemId);
      setOutputQty(selectedRecipe.standardBatchOutput);
      
      const ings: CustomRecipeIngredient[] = selectedRecipe.ingredients.map((ing) => {
        const item = items.find((i) => i.id === ing.itemId);
        return {
          itemId: ing.itemId,
          itemName: ing.itemName,
          category: item?.category || 'processed_intermediate',
          quantity: ing.requiredQtyPerBatch,
          unit: ing.unit,
          lotNumber: item ? `LOT-${item.code}` : undefined
        };
      });
      setCustomIngredients(ings);

      const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const cleanCode = selectedRecipe.code.replace(/[^a-zA-Z0-9]/g, '').slice(-5);
      setBatchLotNumber(`LOT-PAS-${cleanCode}-${today}-${Math.floor(Math.random() * 89 + 10)}`);
      setReferenceCode(`BATCH-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 899 + 100)}`);
    }
  }, [selectedRecipe, items]);

  const handleSelectRecipePreset = (recipe: ProductionRecipe) => {
    setSelectedRecipe(recipe);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleAddIngredientRow = () => {
    const defaultItem = availableFlourIngredients[0];
    if (!defaultItem) return;
    setCustomIngredients([
      ...customIngredients,
      {
        itemId: defaultItem.id,
        itemName: defaultItem.name,
        category: defaultItem.category,
        quantity: 10,
        unit: defaultItem.unit,
        lotNumber: `LOT-${defaultItem.code}`
      }
    ]);
  };

  const handleIngredientChange = (index: number, field: 'itemId' | 'quantity', value: any) => {
    const updated = [...customIngredients];
    if (field === 'itemId') {
      const it = items.find((i) => i.id === value);
      if (it) {
        updated[index] = {
          ...updated[index],
          itemId: it.id,
          itemName: it.name,
          category: it.category,
          unit: it.unit,
          lotNumber: `LOT-${it.code}`
        };
      }
    } else if (field === 'quantity') {
      updated[index] = {
        ...updated[index],
        quantity: Number(value)
      };
    }
    setCustomIngredients(updated);
  };

  const handleRemoveIngredientRow = (index: number) => {
    setCustomIngredients(customIngredients.filter((_, idx) => idx !== index));
  };

  // Check if any ingredient is short in stock
  const ingredientAvailability = customIngredients.map((ing) => {
    const stockItem = items.find((i) => i.id === ing.itemId);
    const available = stockItem?.currentStock || 0;
    const isEnough = available >= ing.quantity;
    return {
      ...ing,
      availableStock: available,
      isEnough
    };
  });

  const isFormValidToProduce = ingredientAvailability.every((i) => i.isEnough) && customIngredients.length > 0 && outputQty > 0;
  const totalIngredientWeightKg = customIngredients.reduce((acc, curr) => acc + curr.quantity, 0);

  const handleProduce = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!selectedOutputItemId) {
      setErrorMessage('กรุณาเลือกรายการสินค้าพาสต้า Bulk ที่จะรับเข้า');
      return;
    }

    if (customIngredients.length === 0) {
      setErrorMessage('กรุณาระบุส่วนผสมแป้งอย่างน้อย 1 รายการ');
      return;
    }

    const res = executeProduction({
      recipeId: selectedRecipe?.id,
      outputItemId: selectedOutputItemId,
      outputQty,
      batchLotNumber,
      referenceCode,
      operatorName: currentOperator,
      productionDate,
      issueDate,
      ingredients: customIngredients,
      notes
    });

    if (res.success) {
      setSuccessMessage(res.message);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // Ignore
      }

      // Generate new lot for next
      const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      setBatchLotNumber(`LOT-PAS-${today}-${Math.floor(Math.random() * 899 + 100)}`);
      setTimeout(() => setSuccessMessage(null), 8000);
    } else {
      setErrorMessage(res.message);
    }
  };

  const recentProductionMoves = movements
    .filter((m) => m.type === 'production_receive')
    .slice(0, 5);

  const targetOutputItem = items.find((i) => i.id === selectedOutputItemId);

  return (
    <div className="space-y-6 pb-12">
      {/* View Header */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-[#1D1D1B]">
                05. สั่งผลิตพาสต้า & ตัดสต็อกแป้ง (Production & Custom Formulation)
              </h2>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-black uppercase border border-blue-300 rounded">
                Customizable Recipe
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
              ปรับอัตราส่วนแป้งข้าว/แป้งกล้วย/ผงซูเปอร์ฟู้ดได้อิสระ • ตัดสต็อกแป้ง • ยังไม่ตัดบรรจุภัณฑ์
            </p>
          </div>
        </div>

        {onOpenAddMaterial && (
          <button
            onClick={onOpenAddMaterial}
            className="px-3.5 py-2 bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider rounded cursor-pointer shadow-xs"
          >
            + เพิ่มสูตร/สินค้าใหม่ [N]
          </button>
        )}
      </div>

      {/* Important Workflow Notice Banner */}
      <div className="bg-amber-50 border-2 border-amber-400 p-3.5 flex items-start gap-3 shadow-xs">
        <Package className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950">
          <span className="font-black block uppercase mb-0.5">
            📌 ข้อกำหนดกระบวนการผลิต: ในขั้นตอนนี้ยังไม่มีการตัดสต็อกบรรจุภัณฑ์
          </span>
          <p className="text-[11px] text-amber-900 leading-relaxed">
            ระบบจะตัดเฉพาะสต็อก <span className="font-bold">แป้งข้าว, แป้งกล้วยดิบ, ผงผัก และสมุนไพร</span> เพื่อผลิตเป็น <span className="font-bold">เส้นพาสต้า Bulk</span> เก็บในถังพักฟู้ดเกรด และจะทำการตัดสต็อกบรรจุภัณฑ์ (เช่น ซองคราฟท์, กล่อง, สติกเกอร์) เมื่อมีการ <span className="font-bold underline">เบิกสินค้าตัดขาย (ขั้นตอนที่ 06)</span> ตามขนาดและคำสั่งซื้อของลูกค้า
          </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Preset Recipes Selector (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border-2 border-black p-4 shadow-sm space-y-3">
            <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 block">
              สูตรมาตรฐานเริ่มต้น (Preset Recipes)
            </span>
            <p className="text-[11px] text-neutral-500">
              คลิกเพื่อโหลดสูตร แล้วสามารถปรับสัดส่วนส่วนผสมได้อิสระในแบบฟอร์มด้านขวา:
            </p>

            <div className="space-y-2">
              {recipes.map((r) => {
                const isSelected = selectedRecipe?.id === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => handleSelectRecipePreset(r)}
                    className={`p-3 border-2 transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'border-black bg-[#F2F2EB] ring-2 ring-black'
                        : 'border-black/20 hover:border-black bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-[10px] font-black px-1.5 py-0.5 bg-black text-white rounded">
                        {r.code}
                      </span>
                      <span className="text-[10px] font-bold text-neutral-400 font-mono">
                        {r.standardBatchOutput} {r.standardBatchUnit}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-black text-[#1D1D1B] mt-1.5">{r.name}</h4>
                    <div className="mt-2 space-y-0.5 text-[10px] text-neutral-600">
                      {r.ingredients.map((ing, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="truncate max-w-[160px]">{ing.itemName}:</span>
                          <span className="font-mono font-bold">{ing.requiredQtyPerBatch} {ing.unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Custom Formulation Editor & Production Form (8 Cols) */}
        <div className="lg:col-span-8">
          <form onSubmit={handleProduce} className="bg-white border-2 border-black p-5 sm:p-6 shadow-sm space-y-5">
            {/* Header */}
            <div className="border-b-2 border-black pb-3 flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-black tracking-[0.2em] text-[#345333] block">
                  ใบสั่งผลิต & ปรับแต่งสูตรส่วนผสม (Batch Formulation)
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#1D1D1B] mt-0.5">
                  {targetOutputItem?.name || 'พาสต้าอินทรีย์ Bulk'}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase text-neutral-400 block">น้ำหนักแป้งรวมที่ใช้</span>
                <span className="text-lg font-black font-mono text-[#345333]">
                  {totalIngredientWeightKg} กก.
                </span>
              </div>
            </div>

            {/* Target Output and Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  ผลิตภัณฑ์สำเร็จรูปที่ผลิต (Target Bulk Product) <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedOutputItemId}
                  onChange={(e) => setSelectedOutputItemId(e.target.value)}
                  className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                >
                  {bulkPastaItems.map((bp) => (
                    <option key={bp.id} value={bp.id}>
                      {bp.name} (สต็อกปัจจุบัน: {bp.currentStock} {bp.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  จำนวนผลผลิตที่คาดว่าจะได้ ({targetOutputItem?.unit || 'กก.'}) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={outputQty}
                  onChange={(e) => setOutputQty(Number(e.target.value))}
                  className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>
            </div>

            {/* Dynamic Ingredient Formulation Table */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[#345333]" />
                  <span>ปรับแต่งสัดส่วนวัตถุดิบและแป้งในแบตช์นี้ (Formulation Ingredients):</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddIngredientRow}
                  className="px-2.5 py-1 bg-black text-white text-[10px] font-black uppercase rounded flex items-center gap-1 cursor-pointer hover:bg-neutral-800"
                >
                  <Plus className="w-3 h-3" />
                  <span>+ เพิ่มส่วนผสม</span>
                </button>
              </div>

              <div className="space-y-2">
                {customIngredients.map((ing, idx) => {
                  const stockItem = items.find((i) => i.id === ing.itemId);
                  const available = stockItem?.currentStock || 0;
                  const isEnough = available >= ing.quantity;

                  return (
                    <div
                      key={idx}
                      className={`p-3 border-2 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        isEnough ? 'bg-[#F9F9F4] border-black/30' : 'bg-red-50 border-red-500'
                      }`}
                    >
                      {/* Item Select */}
                      <div className="flex-1 w-full sm:w-auto">
                        <span className="text-[9px] font-black text-neutral-400 uppercase block mb-0.5">
                          ส่วนผสม #{idx + 1}
                        </span>
                        <select
                          value={ing.itemId}
                          onChange={(e) => handleIngredientChange(idx, 'itemId', e.target.value)}
                          className="w-full bg-white border border-black/40 px-2.5 py-1 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                        >
                          {availableFlourIngredients.map((flr) => (
                            <option key={flr.id} value={flr.id}>
                              {flr.name} (คงเหลือ: {flr.currentStock} {flr.unit})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity Input */}
                      <div className="w-full sm:w-36">
                        <span className="text-[9px] font-black text-neutral-400 uppercase block mb-0.5">
                          ปริมาณที่ใช้ ({ing.unit})
                        </span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0.1"
                            step="any"
                            required
                            value={ing.quantity}
                            onChange={(e) => handleIngredientChange(idx, 'quantity', e.target.value)}
                            className="w-full bg-white border-2 border-black px-2.5 py-1 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                          />
                          <span className="text-xs font-bold text-neutral-500">{ing.unit}</span>
                        </div>
                      </div>

                      {/* Stock Check & Delete */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-1 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isEnough ? 'bg-green-100 text-green-800' : 'bg-red-200 text-red-900 font-black'
                          }`}>
                            {isEnough ? `พร้อมเบิก (${available} ${ing.unit})` : `ขาด ${ing.quantity - available} ${ing.unit}`}
                          </span>
                        </div>

                        {customIngredients.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveIngredientRow(idx)}
                            className="p-1.5 text-neutral-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dates & Lot No. */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-black/20">
              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  วันที่ผลิต (Production Date) <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={productionDate}
                  onChange={(e) => setProductionDate(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  วันที่เบิกวัตถุดิบ (Issue Date) <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  Batch No. / เลขที่การผลิต <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  กำหนด Lot No. พาสต้าที่ผลิตได้ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={batchLotNumber}
                  onChange={(e) => setBatchLotNumber(e.target.value)}
                  className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  บันทึกสภาวะการผลิต / อุณหภูมิอบแห้ง
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs">
                <span className="text-neutral-500">ผู้สั่งผลิต: </span>
                <span className="font-black text-[#1D1D1B]">{currentOperator}</span>
              </div>

              <button
                type="submit"
                disabled={!isFormValidToProduce}
                className={`w-full sm:w-auto px-6 py-3 font-black text-xs uppercase tracking-wider rounded border-2 border-black cursor-pointer shadow-md transition-all flex items-center justify-center gap-2 ${
                  isFormValidToProduce
                    ? 'bg-[#345333] hover:bg-[#284127] text-white'
                    : 'bg-neutral-300 text-neutral-500 cursor-not-allowed border-neutral-400'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ยืนยันผลิต & ตัดสต็อกแป้ง (Bulk Pasta) [Enter]</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Production Log History */}
      <div className="bg-white border-2 border-black shadow-sm mt-6">
        <div className="p-4 border-b-2 border-black bg-[#FDFCF8] flex justify-between items-center">
          <div>
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-sm sm:text-base">
              ประวัติการผลิตพาสต้า & รายการเบิกวัตถุดิบ (Production & Traceability Log)
            </h3>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-0.5">
              Bulk Pasta Output & Raw Material Ingredient Traceability
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black text-white text-[10px] uppercase font-bold tracking-widest">
              <tr>
                <th className="px-3.5 py-2.5">วันที่ผลิต / Batch</th>
                <th className="px-3.5 py-2.5">ผลิตภัณฑ์ที่ได้ (Output Lot)</th>
                <th className="px-3.5 py-2.5 text-right">จำนวนที่ได้</th>
                <th className="px-3.5 py-2.5">วัตถุดิบแป้งที่เบิกใช้ (Traceability)</th>
                <th className="px-3.5 py-2.5">ผู้ควบคุม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-[#1D1D1B]">
              {recentProductionMoves.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400 font-bold">
                    ยังไม่มีประวัติการผลิตพาสต้าในระบบ (ระบบพร้อมสำหรับการบันทึกการผลิตจริง)
                  </td>
                </tr>
              ) : (
                recentProductionMoves.map((mov) => (
                  <tr key={mov.id} className="hover:bg-[#F9F9F4] transition">
                    <td className="px-3.5 py-2.5">
                      <span className="font-bold block">{mov.receivedDate || mov.date}</span>
                      <span className="font-mono text-[10px] text-neutral-500">{mov.referenceCode}</span>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="font-bold block text-[#2E7D32]">{mov.itemName}</span>
                      <span className="font-mono text-[10px] text-neutral-600 font-bold">{mov.lotNumber}</span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono font-black text-sm text-[#2E7D32]">
                      +{mov.quantity} {mov.unit}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {mov.traceLotOrigins && mov.traceLotOrigins.length > 0 ? (
                        <div className="space-y-0.5 text-[10px]">
                          {mov.traceLotOrigins.map((t, idx) => (
                            <div key={idx} className="font-mono text-neutral-700">
                              • {t.itemName}: <span className="font-bold">{t.usedQty} {t.unit}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-neutral-400 italic">เบิกตามสูตรมาตรฐาน</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 font-bold text-xs">{mov.operatorName}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
