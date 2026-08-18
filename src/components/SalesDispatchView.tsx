import React, { useState, useEffect } from 'react';
import { useStock } from '../context/StockContext';
import { StockItem } from '../types';
import { 
  Truck, 
  Boxes, 
  CheckCircle2, 
  AlertTriangle, 
  Printer, 
  Leaf, 
  Package, 
  Plus, 
  Trash2, 
  Layers, 
  Calendar,
  FileCheck,
  Building2,
  DollarSign,
  Search,
  Wheat,
  Sparkles,
  QrCode,
  ArrowRight,
  ShieldCheck,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SelectedPackagingDeduction {
  packagingItemId: string;
  packagingItemName: string;
  quantityUsed: number;
  unit: string;
}

export const SalesDispatchView: React.FC = () => {
  const { items, executeDispatchSales, movements, currentOperator } = useStock();

  // Categories of items that can be sold
  // 1. Milled Rice (ข้าวสารอินทรีย์ เช่น หอมมะลิ105, ไรซ์เบอร์รี่, กาบา, กข43)
  // 2. Pasta (พาสต้า Bulk & Packaged)
  // 3. Processed Flours (แป้งกล้วยดิบ, ผงเคล, ผงบีทรูท, แป้งข้าว 120 Mesh)
  // 4. Byproducts & Raw (รำข้าว, ปลายข้าว, สมุนไพรสด)
  const [salesCategoryTab, setSalesCategoryTab] = useState<'all' | 'rice' | 'pasta' | 'flour' | 'byproduct'>('all');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');

  const riceMilledItems = items.filter(
    (i) => i.subCategory === 'rice_milled'
  );
  const pastaItems = items.filter(
    (i) => i.category === 'finished_good' || i.subCategory === 'pasta_bulk' || i.subCategory === 'pasta_finished'
  );
  const flourItems = items.filter(
    (i) => i.category === 'processed_intermediate'
  );
  const byproductAndRawItems = items.filter(
    (i) => i.id === 'rice-by-broken' || i.id === 'rice-by-bran' || (i.category === 'raw_material' && i.subCategory !== 'rice_paddy' && i.subCategory !== 'rice_milled')
  );

  const getFilteredSalableItems = () => {
    let list: StockItem[] = [];
    if (salesCategoryTab === 'all') {
      list = [...riceMilledItems, ...pastaItems, ...flourItems, ...byproductAndRawItems];
    } else if (salesCategoryTab === 'rice') {
      list = riceMilledItems;
    } else if (salesCategoryTab === 'pasta') {
      list = pastaItems;
    } else if (salesCategoryTab === 'flour') {
      list = flourItems;
    } else if (salesCategoryTab === 'byproduct') {
      list = byproductAndRawItems;
    }

    if (productSearchQuery.trim()) {
      const q = productSearchQuery.toLowerCase();
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q) || i.storageLocation.toLowerCase().includes(q)
      );
    }
    return list;
  };

  const salableItems = getFilteredSalableItems();

  // Available Packaging items in stock
  const packagingItems = items.filter((i) => i.category === 'packaging');

  const CUSTOMER_PRESETS = [
    { name: 'Shopee Official Store (Organic Living)', channel: 'shopee' as const },
    { name: 'TikTok Shop / Lazada Mall', channel: 'shopee' as const },
    { name: 'Gourmet Market (Siam Paragon & EmQuartier)', channel: 'domestic' as const },
    { name: 'Tops Green / Tops Food Hall (Central Group)', channel: 'domestic' as const },
    { name: 'Lemon Farm Organic & Health Stores', channel: 'domestic' as const },
    { name: 'Golden Place (โครงการหลวง)', channel: 'domestic' as const },
    { name: 'Eco Export Partner (Japan & EU Market)', channel: 'export' as const },
    { name: 'North America Organic Distributor (USA/Canada)', channel: 'export' as const },
    { name: 'ริมปิง ซุปเปอร์มาร์เก็ต (Rimping Chiang Mai)', channel: 'domestic' as const },
    { name: 'Greenery Market & Farmers Direct', channel: 'domestic' as const }
  ];

  const [selectedItem, setSelectedItem] = useState<StockItem | null>(() => salableItems[0] || items[0] || null);
  
  // Sales details
  const [salesPackageUnits, setSalesPackageUnits] = useState<number>(100); // 100 กล่อง/ถุง/ถัง
  const [productGramsPerUnit, setProductGramsPerUnit] = useState<number>(250); // 250g ต่อหน่วย
  const [productQtyToDeduct, setProductQtyToDeduct] = useState<number>(25); // 25 กิโลกรัม
  const [salesUnitType, setSalesUnitType] = useState<'packages' | 'bulk_kg'>('packages');
  
  // Sales Channel (ขายในประเทศ / Shopee / ส่งออกต่างประเทศ)
  const [salesChannel, setSalesChannel] = useState<'domestic' | 'shopee' | 'export'>('domestic');
  const [selectedCustomer, setSelectedCustomer] = useState<string>(CUSTOMER_PRESETS[0].name);
  const [isCustomCustomer, setIsCustomCustomer] = useState<boolean>(false);
  const [customCustomerName, setCustomCustomerName] = useState<string>('');
  const [orderTrackingNo, setOrderTrackingNo] = useState<string>('');
  const [salesRemark, setSalesRemark] = useState<string>('ตรวจเช็กสภาพบรรจุภัณฑ์สมบูรณ์ 100% พร้อมซีลสุญญากาศและใบรับรองมาตรฐานอินทรีย์');
  const [unitPrice, setUnitPrice] = useState<number>(95);
  const [dispatchDate, setDispatchDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [referenceCode, setReferenceCode] = useState<string>(
    () => `SO-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 899 + 100)}`
  );
  
  // Lot Number to deduct from
  const [selectedLotNumber, setSelectedLotNumber] = useState<string>('');
  const [customLotInput, setCustomLotInput] = useState<string>('');
  const [lotOriginDate, setLotOriginDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('ตรวจสภาพกล่องและซีลสุญญากาศเรียบร้อย 100% พร้อมใบ Certificate of Analysis (COA)');

  // Packaging deduction list
  const [packagingDeductionList, setPackagingDeductionList] = useState<SelectedPackagingDeduction[]>([]);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showDeliverySlip, setShowDeliverySlip] = useState<boolean>(false);
  const [lastDispatchData, setLastDispatchData] = useState<any>(null);

  // Available lots for selected item from movements & records
  const getAvailableLotsForItem = (item: StockItem | null) => {
    if (!item) return [];
    const lots: { lotNumber: string; date: string; qty: number; type: string }[] = [];
    
    // Check movements where this item was received or yielded
    movements
      .filter((m) => m.itemId === item.id && m.quantity > 0 && m.lotNumber)
      .forEach((m) => {
        if (!lots.some((l) => l.lotNumber === m.lotNumber)) {
          lots.push({
            lotNumber: m.lotNumber,
            date: m.date,
            qty: m.quantity,
            type: m.type === 'receive' ? 'รับเข้า' : m.type === 'rice_milling_yield' ? 'สีข้าว' : m.type === 'milling_yield' ? 'บดแป้ง' : 'ผลิต'
          });
        }
      });

    // Default fallback lots if none found
    if (lots.length === 0) {
      const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      lots.push({
        lotNumber: item.qrBarcode || `LOT-${item.code}-${today}`,
        date: new Date().toISOString().split('T')[0],
        qty: item.currentStock,
        type: 'สต็อกปัจจุบัน'
      });
    }

    return lots;
  };

  const availableLots = getAvailableLotsForItem(selectedItem);

  // When selectedItem changes, setup default packaging deductions & price & lot
  useEffect(() => {
    if (selectedItem) {
      setUnitPrice(Math.round((selectedItem.costPerUnit || 50) * 1.75));
      const lots = getAvailableLotsForItem(selectedItem);
      if (lots.length > 0) {
        setSelectedLotNumber(lots[0].lotNumber);
        setLotOriginDate(lots[0].date);
        setCustomLotInput(lots[0].lotNumber);
      } else {
        const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
        const autoLot = `LOT-DSP-${selectedItem.code.slice(-4)}-${today}`;
        setSelectedLotNumber(autoLot);
        setCustomLotInput(autoLot);
        setLotOriginDate(new Date().toISOString().split('T')[0]);
      }

      // Configure default packaging based on product category
      if (selectedItem.category === 'finished_good' || selectedItem.subCategory === 'pasta_bulk') {
        // Pasta 250g
        setProductGramsPerUnit(250);
        setSalesUnitType('packages');
        const pouch = packagingItems.find((p) => p.id === 'pack-pouch-250') || packagingItems[0];
        const box = packagingItems.find((p) => p.id === 'pack-box-250') || packagingItems[1];
        const label = packagingItems.find((p) => p.id === 'pack-label-qr') || packagingItems[2];
        const carton = packagingItems.find((p) => p.id === 'pack-carton-24');

        const initialList: SelectedPackagingDeduction[] = [];
        if (pouch) initialList.push({ packagingItemId: pouch.id, packagingItemName: pouch.name, quantityUsed: salesPackageUnits, unit: pouch.unit });
        if (box) initialList.push({ packagingItemId: box.id, packagingItemName: box.name, quantityUsed: salesPackageUnits, unit: box.unit });
        if (label) initialList.push({ packagingItemId: label.id, packagingItemName: label.name, quantityUsed: salesPackageUnits, unit: label.unit });
        if (carton) initialList.push({ packagingItemId: carton.id, packagingItemName: carton.name, quantityUsed: Math.ceil(salesPackageUnits / 24), unit: carton.unit });
        setPackagingDeductionList(initialList);
      } else if (selectedItem.subCategory === 'rice_milled') {
        // Rice Milled 1kg vacuum
        setProductGramsPerUnit(1000);
        setSalesUnitType('packages');
        const vacuumBag = packagingItems.find((p) => p.id === 'pack-vac-1kg') || packagingItems[0];
        const label = packagingItems.find((p) => p.id === 'pack-label-qr');
        const list: SelectedPackagingDeduction[] = [];
        if (vacuumBag) list.push({ packagingItemId: vacuumBag.id, packagingItemName: vacuumBag.name, quantityUsed: salesPackageUnits, unit: vacuumBag.unit });
        if (label) list.push({ packagingItemId: label.id, packagingItemName: label.name, quantityUsed: salesPackageUnits, unit: label.unit });
        setPackagingDeductionList(list);
      } else if (selectedItem.category === 'processed_intermediate') {
        // Superfood Powder / Flour 500g or 1kg
        setProductGramsPerUnit(500);
        setSalesUnitType('packages');
        const pouch = packagingItems.find((p) => p.id === 'pack-pouch-250') || packagingItems[0];
        const label = packagingItems.find((p) => p.id === 'pack-label-qr');
        const list: SelectedPackagingDeduction[] = [];
        if (pouch) list.push({ packagingItemId: pouch.id, packagingItemName: pouch.name, quantityUsed: salesPackageUnits, unit: pouch.unit });
        if (label) list.push({ packagingItemId: label.id, packagingItemName: label.name, quantityUsed: salesPackageUnits, unit: label.unit });
        setPackagingDeductionList(list);
      } else {
        // Byproduct / Raw (e.g. Rice Bran, Broken Rice sold bulk in sacks)
        setProductGramsPerUnit(1000);
        setSalesUnitType('bulk_kg');
        const list: SelectedPackagingDeduction[] = [];
        const label = packagingItems.find((p) => p.id === 'pack-label-qr');
        if (label) list.push({ packagingItemId: label.id, packagingItemName: label.name, quantityUsed: Math.ceil(salesPackageUnits / 25), unit: label.unit });
        setPackagingDeductionList(list);
      }
    }
  }, [selectedItem]);

  // Update total kg to deduct when salesPackageUnits or productGramsPerUnit change
  useEffect(() => {
    if (!selectedItem) return;
    if (salesUnitType === 'packages' && selectedItem.unit === 'กก.') {
      const calculatedKg = Number(((salesPackageUnits * productGramsPerUnit) / 1000).toFixed(2));
      setProductQtyToDeduct(calculatedKg);
    } else {
      setProductQtyToDeduct(salesPackageUnits);
    }

    // Also sync packaging quantities
    setPackagingDeductionList((prev) =>
      prev.map((p) => {
        if (p.packagingItemId === 'pack-carton-24') {
          return { ...p, quantityUsed: Math.ceil(salesPackageUnits / 24) };
        }
        return { ...p, quantityUsed: salesPackageUnits };
      })
    );
  }, [salesPackageUnits, productGramsPerUnit, salesUnitType, selectedItem]);

  const handleAddPackagingRow = () => {
    const unused = packagingItems.find(
      (pi) => !packagingDeductionList.some((d) => d.packagingItemId === pi.id)
    ) || packagingItems[0];

    if (unused) {
      setPackagingDeductionList([
        ...packagingDeductionList,
        {
          packagingItemId: unused.id,
          packagingItemName: unused.name,
          quantityUsed: salesPackageUnits,
          unit: unused.unit
        }
      ]);
    }
  };

  const handlePackagingItemChange = (index: number, field: 'packagingItemId' | 'quantityUsed', value: any) => {
    const updated = [...packagingDeductionList];
    if (field === 'packagingItemId') {
      const it = packagingItems.find((p) => p.id === value);
      if (it) {
        updated[index] = {
          ...updated[index],
          packagingItemId: it.id,
          packagingItemName: it.name,
          unit: it.unit
        };
      }
    } else if (field === 'quantityUsed') {
      updated[index] = {
        ...updated[index],
        quantityUsed: Number(value)
      };
    }
    setPackagingDeductionList(updated);
  };

  const handleRemovePackagingRow = (index: number) => {
    setPackagingDeductionList(packagingDeductionList.filter((_, i) => i !== index));
  };

  const totalAmount = salesUnitType === 'packages' ? salesPackageUnits * unitPrice : productQtyToDeduct * unitPrice;

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!selectedItem) return;

    if (selectedItem.currentStock < productQtyToDeduct) {
      setErrorMessage(
        `สินค้าในคลังไม่พอ! ${selectedItem.name} มีอยู่ ${selectedItem.currentStock} ${selectedItem.unit} (ต้องการตัดจ่าย ${productQtyToDeduct} ${selectedItem.unit})`
      );
      return;
    }

    // Check packaging stock availability
    for (const pkg of packagingDeductionList) {
      const pkgItem = items.find((i) => i.id === pkg.packagingItemId);
      if (pkgItem && pkgItem.currentStock < pkg.quantityUsed) {
        setErrorMessage(
          `บรรจุภัณฑ์ ${pkgItem.name} ไม่พอ! คงเหลือ ${pkgItem.currentStock} ${pkgItem.unit} (ต้องใช้ ${pkg.quantityUsed} ${pkgItem.unit})`
        );
        return;
      }
    }

    const finalLot = customLotInput.trim() || selectedLotNumber || `LOT-DSP-${selectedItem.code}-${dispatchDate.replace(/-/g, '')}`;
    const finalCustomer = isCustomCustomer ? (customCustomerName.trim() || 'ลูกค้าทั่วไป') : selectedCustomer;

    const res = executeDispatchSales({
      itemId: selectedItem.id,
      productQtyToDeduct,
      customerName: finalCustomer,
      unitPrice,
      referenceCode,
      operatorName: currentOperator,
      dispatchDate,
      lotNumber: finalLot,
      notes,
      salesChannel,
      salesRemark,
      orderTrackingNo,
      deductPackagingList: packagingDeductionList.map((p) => ({
        packagingItemId: p.packagingItemId,
        quantityUsed: p.quantityUsed
      }))
    });

    if (res.success) {
      setSuccessMessage(res.message);
      setLastDispatchData({
        itemName: selectedItem.name,
        code: selectedItem.code,
        category: selectedItem.category,
        subCategory: selectedItem.subCategory,
        salesPackageUnits,
        productQtyToDeduct,
        productUnit: selectedItem.unit,
        unitPrice,
        totalAmount,
        customer: finalCustomer,
        salesChannel,
        salesRemark,
        orderTrackingNo,
        referenceCode,
        lotNumber: finalLot,
        lotOriginDate,
        operator: currentOperator,
        date: dispatchDate,
        deductedPackaging: packagingDeductionList,
        organicCerts: selectedItem.organicCertifications
      });
      setShowDeliverySlip(true);

      // Refresh SO Code
      setReferenceCode(`SO-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 899 + 100)}`);
      setTimeout(() => setSuccessMessage(null), 8000);
    } else {
      setErrorMessage(res.message);
    }
  };

  const recentSales = movements.filter((m) => m.type === 'sales_dispatch' && m.quantity < 0 && m.itemCategory !== 'packaging').slice(0, 7);

  return (
    <div className="space-y-6 pb-12">
      {/* View Header */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0">
            ↑
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-[#1D1D1B]">
                06. เบิกสินค้าตัดขาย & ตัดสต็อกบรรจุภัณฑ์ (Sales & Packaging Dispatch)
              </h2>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase border border-emerald-300 rounded">
                Multi-Category & Lot Traceability
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
              เลือกตัดขายข้าวสาร • พาสต้า • แป้ง/ผงซูเปอร์ฟู้ด • ผลพลอยได้ | ระบุรหัสล็อต วันที่ และตัดบรรจุภัณฑ์
            </p>
          </div>
        </div>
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
              <div>
                <p className="text-sm font-black uppercase tracking-wide">{successMessage}</p>
                <p className="text-xs text-[#1B5E20] font-bold mt-0.5">
                  บันทึกรหัสล็อตและตัดสต็อกบรรจุภัณฑ์ที่เกี่ยวข้องลงบัญชีคุมเรียบร้อยแล้ว
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowDeliverySlip(true)}
              className="px-3.5 py-1.5 bg-[#2E7D32] text-white text-xs font-black uppercase rounded flex items-center gap-1.5 cursor-pointer hover:bg-[#1B5E20] shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์ใบส่งของ & ใบ Traceability</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Category Selector & Product Picker (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border-2 border-black p-4 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-50 block">
                เลือกประเภทสินค้าที่จะเบิกตัดขาย
              </span>
              <span className="text-[10px] font-mono font-bold text-neutral-400">
                {salableItems.length} รายการ
              </span>
            </div>

            {/* Category Filter Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {[
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'rice', label: '🌾 ขายข้าวสาร' },
                { id: 'pasta', label: '🍝 ขายพาสต้า' },
                { id: 'flour', label: '✨ ขายแป้ง/ผง' },
                { id: 'byproduct', label: '🌾 รำข้าว/อื่นๆ' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSalesCategoryTab(tab.id as any)}
                  className={`px-2 py-1.5 text-xs font-black uppercase rounded text-center transition-all cursor-pointer ${
                    salesCategoryTab === tab.id
                      ? 'bg-black text-white'
                      : 'bg-[#F2F2EB] text-neutral-800 hover:bg-neutral-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Product Search */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อสินค้า, SKU, ไซโล..."
                value={productSearchQuery}
                onChange={(e) => setProductSearchQuery(e.target.value)}
                className="w-full bg-[#F9F9F4] border border-black/30 rounded pl-9 pr-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
              />
            </div>

            {/* Product Item List */}
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {salableItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const isLow = item.currentStock <= item.minStockAlert;
                
                let badgeLabel = 'สินค้าพร้อมขาย';
                let badgeClass = 'bg-neutral-800 text-white';
                if (item.subCategory === 'rice_milled') {
                  badgeLabel = '🌾 ข้าวสารอินทรีย์';
                  badgeClass = 'bg-[#345333] text-white';
                } else if (item.category === 'finished_good' || item.subCategory === 'pasta_bulk') {
                  badgeLabel = '🍝 พาสต้าอินทรีย์';
                  badgeClass = 'bg-blue-800 text-white';
                } else if (item.category === 'processed_intermediate') {
                  badgeLabel = '✨ แป้ง/ผงซูเปอร์ฟู้ด';
                  badgeClass = 'bg-amber-800 text-white';
                } else if (item.id === 'rice-by-broken' || item.id === 'rice-by-bran') {
                  badgeLabel = '🌾 ผลพลอยได้';
                  badgeClass = 'bg-neutral-600 text-white';
                }

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item);
                      setSuccessMessage(null);
                      setErrorMessage(null);
                    }}
                    className={`p-3 border-2 transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'border-black bg-[#F2F2EB] ring-2 ring-black'
                        : 'border-black/20 hover:border-black bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`font-mono text-[9px] font-black px-1.5 py-0.5 rounded ${badgeClass}`}>
                        {badgeLabel}
                      </span>
                      <span className={`font-mono text-xs font-black ${isLow ? 'text-red-600' : 'text-[#345333]'}`}>
                        {item.currentStock.toLocaleString()} {item.unit}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-black text-[#1D1D1B] mt-1.5">{item.name}</h4>
                    <div className="flex items-center justify-between text-[10px] text-neutral-500 font-bold mt-1">
                      <span>SKU: {item.code}</span>
                      <span>จัดเก็บ: {item.storageLocation}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Dispatch Form & Packaging Deduction Configurator (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedItem ? (
            <form onSubmit={handleDispatch} className="bg-white border-2 border-black p-5 sm:p-6 shadow-sm space-y-5">
              {/* Product Header & Pricing */}
              <div className="border-b-2 border-black pb-3 flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] text-[#345333] block">
                    ใบเบิกสินค้าตัดขาย & บันทึกการตรวจสอบย้อนกลับ (Sales Dispatch & Traceability)
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#1D1D1B] mt-0.5">
                    {selectedItem.name}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs font-bold text-neutral-600 mt-1">
                    <span className="font-mono bg-black/10 px-1.5 py-0.5 rounded text-black">SKU: {selectedItem.code}</span>
                    <span className="text-[#345333] font-mono">สต็อกพร้อมจำหน่าย: {selectedItem.currentStock} {selectedItem.unit}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase text-neutral-400 block">มูลค่าขายรวม</span>
                  <span className="text-xl font-black font-mono text-[#345333]">
                    ฿{totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* 1. เลือก Lot Number & วันที่รับเข้า/แปรรูปของล็อตที่จะตัดจ่าย */}
              <div className="bg-[#FDFCF8] border-2 border-black p-4 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-[#345333]" />
                  <span>1. เลือกรหัสล็อตสินค้าที่จะตัดขาย (Lot Number Traceability)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      เลือกล็อตในสต็อก (Available Lots)
                    </label>
                    <select
                      value={selectedLotNumber}
                      onChange={(e) => {
                        const lot = e.target.value;
                        setSelectedLotNumber(lot);
                        setCustomLotInput(lot);
                        const found = availableLots.find((l) => l.lotNumber === lot);
                        if (found) setLotOriginDate(found.date);
                      }}
                      className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                    >
                      {availableLots.map((l, idx) => (
                        <option key={idx} value={l.lotNumber}>
                          {l.lotNumber} ({l.type} วันที่: {l.date} - คงเหลือ: {l.qty} {selectedItem.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      รหัสล็อตที่ระบุบนกล่อง/ใบส่งของ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customLotInput}
                      onChange={(e) => setCustomLotInput(e.target.value)}
                      placeholder="เช่น LOT-RIC105-260815-A"
                      className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-white border border-black/20 p-2 rounded">
                  <span className="font-bold text-neutral-600">
                    📅 วันที่รับเข้า/สีข้าว/ผลิตของล็อตนี้: <b className="font-mono text-black">{lotOriginDate || '2026-08-15'}</b>
                  </span>
                  <span className="font-bold text-emerald-800">
                    ✓ รองรับระบบสืบย้อนกลับ Organic Traceability 100%
                  </span>
                </div>
              </div>

              {/* 2. จำนวนที่ตัดขาย & คำนวณน้ำหนักสินค้า */}
              <div className="bg-[#F9F9F4] border-2 border-black p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-[#345333]" />
                    <span>2. จำนวนที่ตัดขาย & ปริมาณสุทธิที่ตัดออกจากคลัง</span>
                  </h4>
                  <div className="flex gap-1 bg-white border border-black/30 p-0.5 rounded text-[10px] font-black">
                    <button
                      type="button"
                      onClick={() => setSalesUnitType('packages')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        salesUnitType === 'packages' ? 'bg-black text-white' : 'text-neutral-700'
                      }`}
                    >
                      แบบกล่อง/ซอง
                    </button>
                    <button
                      type="button"
                      onClick={() => setSalesUnitType('bulk_kg')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        salesUnitType === 'bulk_kg' ? 'bg-black text-white' : 'text-neutral-700'
                      }`}
                    >
                      แบบตัด กก. โดยตรง
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      {salesUnitType === 'packages' ? 'จำนวนกล่อง/ถุง/ซองที่ขาย' : `จำนวนที่ขาย (${selectedItem.unit})`} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={salesPackageUnits}
                      onChange={(e) => setSalesPackageUnits(Number(e.target.value))}
                      className="w-full bg-white border-2 border-black px-3 py-2 text-sm font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  {salesUnitType === 'packages' ? (
                    <div>
                      <label className="text-[11px] font-black uppercase block mb-1">
                        น้ำหนักต่อหน่วย (กรัม)
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={productGramsPerUnit}
                        onChange={(e) => setProductGramsPerUnit(Number(e.target.value))}
                        className="w-full bg-white border border-black/40 px-3 py-2 text-sm font-bold font-mono text-[#1D1D1B] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="text-[11px] font-black uppercase block mb-1">
                        ราคาขายต่อ {selectedItem.unit} (บาท)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(Number(e.target.value))}
                        className="w-full bg-white border border-black/40 px-3 py-2 text-sm font-bold font-mono text-[#1D1D1B] focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[11px] font-black uppercase text-[#345333] block mb-1">
                      ยอดตัดสต็อกสินค้าจริง ({selectedItem.unit}) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0.1"
                      step="any"
                      required
                      value={productQtyToDeduct}
                      onChange={(e) => setProductQtyToDeduct(Number(e.target.value))}
                      className="w-full bg-emerald-50 border-2 border-[#345333] px-3 py-2 text-sm font-black font-mono text-[#345333] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 3. ตัดสต็อกบรรจุภัณฑ์ที่ใช้จริงในออเดอร์นี้ */}
              <div className="bg-white border-2 border-black p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-[#345333]" />
                      <span>3. ตัดสต็อกบรรจุภัณฑ์ที่ใช้จริง (Packaging Stock Deduction)</span>
                    </h4>
                    <p className="text-[10px] text-neutral-500 font-bold">
                      ระบบจะตัดสต็อกซอง, กล่อง, สติกเกอร์, ลังบรรจุภัณฑ์ตามที่ระบุอัตโนมัติ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPackagingRow}
                    className="px-2 py-1 bg-black text-white text-[10px] font-black uppercase rounded flex items-center gap-1 cursor-pointer hover:bg-neutral-800"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ เพิ่มบรรจุภัณฑ์</span>
                  </button>
                </div>

                {packagingDeductionList.length === 0 ? (
                  <div className="p-3 bg-neutral-100 border border-dashed border-black/30 text-center text-xs font-bold text-neutral-500 rounded">
                    ไม่มีรายการตัดบรรจุภัณฑ์ (เช่น กรณีขาย Bulk ยกถัง หรือลูกค้าเตรียมบรรจุภัณฑ์มาเอง)
                  </div>
                ) : (
                  <div className="space-y-2">
                    {packagingDeductionList.map((pkg, idx) => {
                      const currentItem = items.find((i) => i.id === pkg.packagingItemId);
                      const isShortage = (currentItem?.currentStock || 0) < pkg.quantityUsed;

                      return (
                        <div
                          key={idx}
                          className={`p-2.5 border-2 flex flex-col sm:flex-row items-center justify-between gap-2 ${
                            isShortage ? 'border-red-500 bg-red-50' : 'border-black/20 bg-[#F9F9F4]'
                          }`}
                        >
                          <div className="flex-1 w-full">
                            <select
                              value={pkg.packagingItemId}
                              onChange={(e) => handlePackagingItemChange(idx, 'packagingItemId', e.target.value)}
                              className="w-full bg-white border border-black/40 px-2 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                            >
                              {packagingItems.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (คงเหลือ: {p.currentStock} {p.unit} - ขนาด: {p.packagingSize || 'มาตรฐาน'})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-black uppercase">ใช้:</span>
                              <input
                                type="number"
                                min="1"
                                value={pkg.quantityUsed}
                                onChange={(e) => handlePackagingItemChange(idx, 'quantityUsed', e.target.value)}
                                className="w-20 bg-white border border-black/40 px-2 py-1 text-xs font-mono font-black text-right focus:outline-none"
                              />
                              <span className="text-xs font-mono text-neutral-600">{pkg.unit}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemovePackagingRow(idx)}
                              className="p-1 text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4. ช่องทางการขาย & ลูกค้าปลายทาง (Domestic / Shopee / Export) */}
              <div className="bg-[#FDFCF8] border-2 border-black p-4 space-y-4">
                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] block mb-2">
                    4. ช่องทางการจัดจำหน่าย (Sales Channel) <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'domestic', label: '🇹🇭 ขายในประเทศ', desc: 'ห้าง/ร้านค้าสุขภาพ/Modern Trade' },
                      { id: 'shopee', label: '🛒 Shopee / ออนไลน์', desc: 'E-Commerce / Direct Order' },
                      { id: 'export', label: '✈️ ส่งออกต่างประเทศ', desc: 'EU / US / Japan Export' },
                    ].map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setSalesChannel(ch.id as any);
                          const matchedPreset = CUSTOMER_PRESETS.find((c) => c.channel === ch.id);
                          if (matchedPreset) setSelectedCustomer(matchedPreset.name);
                        }}
                        className={`p-2.5 rounded border-2 text-left transition cursor-pointer flex flex-col justify-between ${
                          salesChannel === ch.id
                            ? 'bg-black text-white border-black shadow-xs'
                            : 'bg-white text-[#1D1D1B] border-black/20 hover:border-black'
                        }`}
                      >
                        <span className="text-xs font-black">{ch.label}</span>
                        <span className={`text-[10px] mt-0.5 ${salesChannel === ch.id ? 'text-neutral-300' : 'text-neutral-500'}`}>
                          {ch.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-black uppercase text-[#1D1D1B]">
                        ลูกค้า / ห้าง / ผู้รับปลายทาง <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsCustomCustomer(!isCustomCustomer)}
                        className="text-[10px] font-bold text-blue-700 hover:underline cursor-pointer"
                      >
                        {isCustomCustomer ? '← เลือกจากรายชื่อที่มี' : '+ ระบุชื่อลูกค้าเอง'}
                      </button>
                    </div>

                    {isCustomCustomer ? (
                      <input
                        type="text"
                        required
                        placeholder="ระบุชื่อลูกค้า / บริษัท / ผู้สั่งซื้อ"
                        value={customCustomerName}
                        onChange={(e) => setCustomCustomerName(e.target.value)}
                        className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black text-[#1D1D1B] focus:outline-none"
                      />
                    ) : (
                      <select
                        value={selectedCustomer}
                        onChange={(e) => setSelectedCustomer(e.target.value)}
                        className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black text-[#1D1D1B] focus:outline-none"
                      >
                        {CUSTOMER_PRESETS.filter((c) => c.channel === salesChannel).map((c, i) => (
                          <option key={i} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                        {CUSTOMER_PRESETS.filter((c) => c.channel !== salesChannel).map((c, i) => (
                          <option key={`other-${i}`} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      ราคาขาย/หน่วย (บาท) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(Number(e.target.value))}
                      className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      วันที่เบิกตัดขาย (Dispatch Date) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={dispatchDate}
                      onChange={(e) => setDispatchDate(e.target.value)}
                      className="w-full bg-white border border-black/40 px-3 py-2 text-xs font-mono font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      เลขที่ใบสั่งขาย (SO / DO Ref)
                    </label>
                    <input
                      type="text"
                      required
                      value={referenceCode}
                      onChange={(e) => setReferenceCode(e.target.value)}
                      className="w-full bg-white border border-black/40 px-3 py-2 text-xs font-mono font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      เลขพัสดุ / Tracking No. (ถ้ามี)
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น TH0129384920 หรือ AWB-889"
                      value={orderTrackingNo}
                      onChange={(e) => setOrderTrackingNo(e.target.value)}
                      className="w-full bg-white border border-black/40 px-3 py-2 text-xs font-mono font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      หมายเหตุการขาย / Remark สำหรับคำสั่งซื้อ
                    </label>
                    <input
                      type="text"
                      value={salesRemark}
                      onChange={(e) => setSalesRemark(e.target.value)}
                      placeholder="เช่น ออเดอร์โปรโมชัน Shopee 8.8, ลูกค้าขอเพิ่ม COA"
                      className="w-full bg-white border border-black/40 px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase block mb-1">
                      การตรวจสภาพบรรจุภัณฑ์ / QC Notes
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-white border border-black/40 px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-[#345333] hover:bg-[#284127] text-white font-black text-sm uppercase tracking-wider rounded border-2 border-black shadow flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
              >
                <Truck className="w-5 h-5" />
                <span>ยืนยันเบิกตัดขายสินค้า & ตัดสต็อกบรรจุภัณฑ์ทันที</span>
              </button>
            </form>
          ) : (
            <div className="bg-white border-2 border-black p-12 text-center text-neutral-400 font-bold shadow-sm">
              กรุณาเลือกรายการสินค้าที่ต้องการเบิกตัดขายจากรายการด้านซ้าย
            </div>
          )}
        </div>
      </div>

      {/* Recent Sales History & Traceability Audit Log */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center border-b-2 border-black pb-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#345333]" />
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              ประวัติการเบิกตัดขายและตัดสต็อกบรรจุภัณฑ์ล่าสุด (Recent Sales Dispatches & Traceability Log)
            </h3>
          </div>
          <span className="text-[10px] text-neutral-500 font-mono font-bold">
            Audit Ready
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
              <tr>
                <th className="px-3 py-2">วันที่เบิกขาย</th>
                <th className="px-3 py-2">ช่องทาง</th>
                <th className="px-3 py-2">เลขที่ SO / DO</th>
                <th className="px-3 py-2">รายการสินค้าที่ขาย</th>
                <th className="px-3 py-2">รหัสล็อต (Lot Number)</th>
                <th className="px-3 py-2 text-right">จำนวนตัดขาย</th>
                <th className="px-3 py-2">บรรจุภัณฑ์ที่ตัดสต็อก</th>
                <th className="px-3 py-2">ลูกค้า / ปลายทาง</th>
                <th className="px-3 py-2 text-right">มูลค่ารวม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-[#1D1D1B]">
              {recentSales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-neutral-400 font-bold">
                    ยังไม่มีประวัติการเบิกตัดขายสินค้าในระบบ (พร้อมสำหรับการบันทึกการตัดขายจริง)
                  </td>
                </tr>
              ) : (
                recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-[#F9F9F4]">
                    <td className="px-3 py-2.5 font-mono text-[11px] font-bold">{sale.date}</td>
                    <td className="px-3 py-2.5">
                      {sale.salesChannel === 'shopee' ? (
                        <span className="px-1.5 py-0.5 bg-orange-100 text-orange-800 border border-orange-300 rounded font-black text-[9px]">
                          🛒 Shopee/ออนไลน์
                        </span>
                      ) : sale.salesChannel === 'export' ? (
                        <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 border border-blue-300 rounded font-black text-[9px]">
                          ✈️ ส่งออก
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-black text-[9px]">
                          🇹🇭 ในประเทศ
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-black text-[11px] text-blue-800">
                      <div>{sale.referenceCode}</div>
                      {sale.orderTrackingNo && (
                        <div className="text-[9px] text-neutral-500 font-normal">Tracking: {sale.orderTrackingNo}</div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-black text-xs">
                      <div>{sale.itemName}</div>
                      {sale.salesRemark && (
                        <div className="text-[9px] text-neutral-500 font-normal italic">หมายเหตุ: {sale.salesRemark}</div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] font-black text-[#345333]">{sale.lotNumber}</td>
                    <td className="px-3 py-2.5 text-right font-mono font-black text-red-700">
                      {Math.abs(sale.quantity)} {sale.unit}
                    </td>
                    <td className="px-3 py-2.5">
                      {sale.deductedPackagingItems && sale.deductedPackagingItems.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {sale.deductedPackagingItems.map((p, i) => (
                            <span key={i} className="text-[9px] font-bold px-1.5 py-0.2 bg-amber-100 text-amber-900 border border-amber-300 rounded">
                              {p.packagingItemName}: {p.quantityUsed} {p.unit}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-neutral-400 font-bold">ไม่มีบรรจุภัณฑ์</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[11px] font-bold text-neutral-700">{sale.customerOrDestination || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono font-black text-xs">
                      ฿{sale.totalCost?.toLocaleString() || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Delivery Order (DO) & Traceability Modal */}
      {showDeliverySlip && lastDispatchData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black w-full max-w-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b-2 border-black pb-3">
              <div>
                <span className="text-[10px] uppercase font-black tracking-widest text-[#345333]">
                  Raitong Organics Farm Co., Ltd.
                </span>
                <h3 className="text-lg font-black uppercase text-[#1D1D1B]">
                  ใบส่งมอบสินค้าและหนังสือรับรองการตรวจสอบย้อนกลับ (Delivery Order & Traceability Certificate)
                </h3>
              </div>
              <button
                onClick={() => setShowDeliverySlip(false)}
                className="w-7 h-7 bg-black text-white font-bold rounded flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[#F9F9F4] border border-black/20 p-3 rounded">
              <div>
                <span className="text-neutral-500 font-bold block">เลขที่เอกสาร:</span>
                <span className="font-mono font-black text-sm">{lastDispatchData.referenceCode}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold block">วันที่ตัดจ่าย / ส่งมอบ:</span>
                <span className="font-mono font-black text-sm">{lastDispatchData.date}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold block">ช่องทางการจำหน่าย:</span>
                <span className="font-black text-xs">
                  {lastDispatchData.salesChannel === 'shopee'
                    ? '🛒 Shopee / ออนไลน์'
                    : lastDispatchData.salesChannel === 'export'
                    ? '✈️ ส่งออกต่างประเทศ'
                    : '🇹🇭 ในประเทศ / ห้าง'}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold block">ลูกค้าปลายทาง:</span>
                <span className="font-black text-sm">{lastDispatchData.customer}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold block">เลข Tracking / AWB:</span>
                <span className="font-mono font-bold text-xs">{lastDispatchData.orderTrackingNo || '-'}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold block">ผู้ตรวจปล่อยสินค้า:</span>
                <span className="font-bold text-sm">{lastDispatchData.operator}</span>
              </div>
            </div>

            {lastDispatchData.salesRemark && (
              <div className="bg-amber-50 border border-amber-300 p-2.5 rounded text-xs">
                <span className="font-black text-amber-900 block">หมายเหตุคำสั่งซื้อ (Sales Remark):</span>
                <span className="text-amber-950 font-medium">{lastDispatchData.salesRemark}</span>
              </div>
            )}

            <div className="border border-black p-3 space-y-2">
              <span className="text-[10px] font-black uppercase text-neutral-500 tracking-wider block">
                ข้อมูลสินค้าและรหัสล็อตตรวจสอบย้อนกลับ (Product & Lot Information)
              </span>
              <div className="flex justify-between items-center text-sm font-black border-b border-black/10 pb-1">
                <span>{lastDispatchData.itemName}</span>
                <span className="font-mono text-base text-[#345333]">
                  {lastDispatchData.salesPackageUnits} หน่วย ({lastDispatchData.productQtyToDeduct} {lastDispatchData.productUnit})
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div>รหัสล็อตสินค้า: <b className="text-black">{lastDispatchData.lotNumber}</b></div>
                <div>วันที่ผลิต/รับเข้าของล็อต: <b className="text-black">{lastDispatchData.lotOriginDate || lastDispatchData.date}</b></div>
                <div>ราคาต่อหน่วย: ฿{lastDispatchData.unitPrice}</div>
                <div>มูลค่าส่งมอบรวม: ฿{lastDispatchData.totalAmount.toLocaleString()}</div>
              </div>
            </div>

            {/* Packaging Deducted */}
            <div className="border border-black p-3 space-y-2 bg-[#FDFCF8]">
              <span className="text-[10px] font-black uppercase text-amber-900 tracking-wider block">
                บรรจุภัณฑ์ที่ตัดสต็อกในออเดอร์นี้ (Packaging Deducted)
              </span>
              <div className="space-y-1 text-xs">
                {lastDispatchData.deductedPackaging?.map((p: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center font-bold">
                    <span>• {p.packagingItemName}</span>
                    <span className="font-mono font-black">{p.quantityUsed} {p.unit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase rounded flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <Printer className="w-4 h-4" />
                <span>พิมพ์เอกสารฉบับนี้ (Print Document)</span>
              </button>
              <button
                onClick={() => setShowDeliverySlip(false)}
                className="px-4 py-2.5 bg-[#F2F2EB] hover:bg-neutral-300 border-2 border-black text-[#1D1D1B] font-black text-xs uppercase rounded cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

