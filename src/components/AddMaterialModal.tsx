import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { ItemCategory, RawSubCategory, StockItem, ORGANIC_CERT_OPTIONS } from '../types';
import { 
  Plus, 
  X, 
  Sparkles, 
  ShieldCheck, 
  Wheat, 
  ShoppingBag, 
  Package, 
  Utensils, 
  Leaf, 
  ArrowRight,
  CheckCircle2,
  Warehouse,
  PackageCheck
} from 'lucide-react';

interface AddMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: ItemCategory;
  onSuccess?: (createdItem: StockItem) => void;
}

export const AddMaterialModal: React.FC<AddMaterialModalProps> = ({
  isOpen,
  onClose,
  initialCategory = 'raw_material',
  onSuccess
}) => {
  const { addNewStockItem, items } = useStock();

  // Form states
  const [category, setCategory] = useState<ItemCategory>(initialCategory);
  const [subCategory, setSubCategory] = useState<RawSubCategory>('vegetable');
  const [name, setName] = useState<string>('');
  const [nameEn, setNameEn] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [unit, setUnit] = useState<string>('กก.');
  const [minStockAlert, setMinStockAlert] = useState<number>(50);
  const [costPerUnit, setCostPerUnit] = useState<number>(45);
  const [storageLocation, setStorageLocation] = useState<string>('ไซโลวัตถุดิบ A-01');
  const [selectedOrganicCerts, setSelectedOrganicCerts] = useState<string[]>(['ปรับเปลี่ยน', 'IFOAM', 'EU']);
  const [supplier, setSupplier] = useState<string>('วิสาหกิจชุมชนเกษตรอินทรีย์');
  const [moistureStandardMax, setMoistureStandardMax] = useState<number | undefined>(14.0);
  const [shelfLifeDays, setShelfLifeDays] = useState<number>(90);
  const [description, setDescription] = useState<string>('');

  // Initial Inward Stocking fields (เพิ่มจำนวนและวันที่รับเข้าตามคำขอผู้ใช้)
  const [recordInitialStock, setRecordInitialStock] = useState<boolean>(true);
  const [initialQuantity, setInitialQuantity] = useState<number>(100);
  const [initialReceivedDate, setInitialReceivedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [initialLotNumber, setInitialLotNumber] = useState<string>(`LOT-INIT-${Date.now().toString().slice(-4)}`);
  const [initialMoisture, setInitialMoisture] = useState<number | undefined>(12.8);
  const [initialNotes, setInitialNotes] = useState<string>('รับเข้าล็อตแรกพร้อมการขึ้นทะเบียนสินค้า');
  
  // Packaging specific fields
  const [packagingSize, setPackagingSize] = useState<string>('14 x 20 + 4 ซม.');
  const [packagingSpec, setPackagingSpec] = useState<string>('Barrier Foil 120 micron Food Grade');
  const [packagingSourceOrigin, setPackagingSourceOrigin] = useState<string>('โรงงานบรรจุภัณฑ์มาตรฐานสากล');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  // Presets for fast entry
  const QUICK_TEMPLATES = [
    {
      title: '🌾 ข้าวเปลือกหอมมะลิ 105 อินทรีย์',
      category: 'raw_material' as ItemCategory,
      subCategory: 'rice_paddy' as RawSubCategory,
      name: 'ข้าวเปลือกหอมมะลิ 105 อินทรีย์ (ทุ่งกุลา)',
      nameEn: 'Organic Jasmine 105 Paddy Rice',
      prefix: 'RAW-PAD105',
      unit: 'กก.',
      cost: 22,
      minAlert: 500,
      initialStock: 2000,
      storage: 'ไซโลข้าวเปลือก Silo-01',
      certs: ['ปรับเปลี่ยน', 'IFOAM', 'EU', 'COR', 'FT'],
      moisture: 13.0,
      supplier: 'สหกรณ์การเกษตรอินทรีย์ทุ่งกุลาร้องไห้',
      shelfLife: 365
    },
    {
      title: '🌾 ข้าวเปลือกไรซ์เบอร์รี่ อินทรีย์',
      category: 'raw_material' as ItemCategory,
      subCategory: 'rice_paddy' as RawSubCategory,
      name: 'ข้าวเปลือกไรซ์เบอร์รี่อินทรีย์',
      nameEn: 'Organic Riceberry Paddy Rice',
      prefix: 'RAW-PADRB',
      unit: 'กก.',
      cost: 26,
      minAlert: 400,
      initialStock: 1500,
      storage: 'ไซโลข้าวเปลือก Silo-02',
      certs: ['IFOAM', 'EU', 'COR', 'Organic Thailand'],
      moisture: 13.0,
      supplier: 'กลุ่มเกษตรกรอินทรีย์วิถีไทย',
      shelfLife: 365
    },
    {
      title: '🥬 ผักเคลไดโนอินทรีย์สด (Dino Kale)',
      category: 'raw_material' as ItemCategory,
      subCategory: 'vegetable' as RawSubCategory,
      name: 'ผักเคลไดโนอินทรีย์สด (Dino Kale)',
      nameEn: 'Fresh Organic Dino Kale',
      prefix: 'RAW-KALE',
      unit: 'กก.',
      cost: 65,
      minAlert: 80,
      initialStock: 150,
      storage: 'ห้องเย็น 4°C Cold Room C-01',
      certs: ['IFOAM', 'EU', 'Organic Thailand'],
      moisture: 88.0,
      supplier: 'วิสาหกิจชุมชนผักอินทรีย์เชียงใหม่',
      shelfLife: 14
    },
    {
      title: '🍌 กล้วยน้ำว้าดิบอินทรีย์ (เขียวสด 70%)',
      category: 'raw_material' as ItemCategory,
      subCategory: 'fruit' as RawSubCategory,
      name: 'กล้วยน้ำว้าดิบอินทรีย์ 70% (เขียวสด)',
      nameEn: 'Green Raw Namwa Banana',
      prefix: 'RAW-BAN',
      unit: 'กก.',
      cost: 25,
      minAlert: 100,
      initialStock: 300,
      storage: 'คลังผลไม้อินทรีย์ Room B-02',
      certs: ['ปรับเปลี่ยน', 'IFOAM', 'EU', 'COR', 'FT'],
      moisture: 72.0,
      supplier: 'สวนกล้วยน้ำว้าอินทรีย์เพชรบูรณ์',
      shelfLife: 21
    },
    {
      title: '📦 กล่องบรรจุภัณฑ์พาสต้าคราฟท์ (Kraft Box)',
      category: 'packaging' as ItemCategory,
      subCategory: 'packaging' as RawSubCategory,
      name: 'กล่องบรรจุภัณฑ์พาสต้ากระดาษคราฟท์ฟู้ดเกรด',
      nameEn: 'Food-Grade Kraft Pasta Box 250g',
      prefix: 'PKG-BOX-KRAFT',
      unit: 'ใบ',
      cost: 4.5,
      minAlert: 300,
      initialStock: 1000,
      storage: 'คลังบรรจุภัณฑ์แห้ง Rack P-01',
      certs: ['FSC Certified', 'Food Contact Safe'],
      supplier: 'บริษัท อีโคแพ็ค อินเตอร์เนชั่นแนล จำกัด',
      size: '15 x 22 x 4.5 ซม. (บรรจุ 250 กรัม)',
      spec: 'กระดาษคราฟท์ Food Grade หนา 350 gsm เจาะหน้าต่าง PLA ย่อยสลายได้',
      origin: 'โรงงานมาตรฐาน ISO 22000 สมุทรปราการ',
      shelfLife: 730
    }
  ];

  const handleApplyTemplate = (tpl: any) => {
    setCategory(tpl.category);
    if (tpl.subCategory) setSubCategory(tpl.subCategory);
    setName(tpl.name);
    setNameEn(tpl.nameEn || '');
    setCode(`${tpl.prefix}-${Math.floor(Math.random() * 899 + 100)}`);
    setUnit(tpl.unit);
    setCostPerUnit(tpl.cost);
    setMinStockAlert(tpl.minAlert);
    if (tpl.initialStock) {
      setInitialQuantity(tpl.initialStock);
      setRecordInitialStock(true);
    }
    setStorageLocation(tpl.storage);
    if (tpl.certs) setSelectedOrganicCerts(tpl.certs);
    if (tpl.moisture !== undefined) {
      setMoistureStandardMax(tpl.moisture);
      setInitialMoisture(tpl.moisture <= 14.0 ? tpl.moisture : 13.0);
    }
    setSupplier(tpl.supplier);
    setShelfLifeDays(tpl.shelfLife);
    if (tpl.size) setPackagingSize(tpl.size);
    if (tpl.spec) setPackagingSpec(tpl.spec);
    if (tpl.origin) setPackagingSourceOrigin(tpl.origin);
    setErrorMsg(null);
  };

  const toggleOrganicCert = (certId: string) => {
    if (selectedOrganicCerts.includes(certId)) {
      setSelectedOrganicCerts(selectedOrganicCerts.filter((c) => c !== certId));
    } else {
      setSelectedOrganicCerts([...selectedOrganicCerts, certId]);
    }
  };

  const handleCategoryChange = (newCat: ItemCategory) => {
    setCategory(newCat);
    if (newCat === 'packaging') {
      setUnit('ชิ้น');
      setStorageLocation('คลังบรรจุภัณฑ์แห้ง Rack P-01');
      setMoistureStandardMax(undefined);
    } else if (newCat === 'processed_intermediate') {
      setUnit('กก.');
      setStorageLocation('ห้องเก็บแป้งแห้งแอร์คอนดิชั่น');
      setMoistureStandardMax(8.0);
    } else {
      setUnit('กก.');
      setStorageLocation('ไซโลวัตถุดิบ A-01');
      setMoistureStandardMax(14.0);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('กรุณาระบุชื่อวัตถุดิบหรือสินค้า');
      return;
    }

    const finalCode = code.trim() || `SKU-${Date.now().toString().slice(-6)}`;
    const duplicate = items.find((i) => i.code.toLowerCase() === finalCode.toLowerCase());
    if (duplicate) {
      setErrorMsg(`รหัส SKU ${finalCode} ซ้ำกับรายการที่มีอยู่แล้ว`);
      return;
    }

    const newItemData: Omit<StockItem, 'id'> = {
      code: finalCode,
      name: name.trim(),
      nameEn: nameEn.trim() || name.trim(),
      category,
      subCategory: category === 'raw_material' ? subCategory : category === 'packaging' ? 'packaging_material' : category === 'processed_intermediate' ? 'processed_flour' : 'pasta_bulk',
      unit,
      currentStock: 0,
      minStockAlert: Number(minStockAlert) || 10,
      costPerUnit: Number(costPerUnit) || 0,
      storageLocation: storageLocation.trim() || 'คลังสินค้าหลัก',
      supplier: supplier.trim() || 'วิสาหกิจชุมชนเกษตรอินทรีย์',
      organicCertification: (selectedOrganicCerts[0] as any) || 'Organic Thailand',
      organicCertifications: selectedOrganicCerts,
      qrBarcode: finalCode,
      moistureStandardMax: category !== 'packaging' && moistureStandardMax ? Number(moistureStandardMax) : undefined,
      shelfLifeDays: Number(shelfLifeDays) || 365,
      description: description.trim() || undefined,
      packagingSize: category === 'packaging' ? packagingSize : undefined,
      packagingSpec: category === 'packaging' ? packagingSpec : undefined,
      packagingSourceOrigin: category === 'packaging' ? packagingSourceOrigin : undefined,
      lastInspectionStatus: 'perfect'
    };

    const initialStockPayload = recordInitialStock && initialQuantity > 0 ? {
      quantity: Number(initialQuantity),
      receivedDate: initialReceivedDate || new Date().toISOString().split('T')[0],
      lotNumber: initialLotNumber.trim() || `LOT-${finalCode}-${initialReceivedDate.replace(/-/g, '')}`,
      moistureActual: category !== 'packaging' ? initialMoisture : undefined,
      notes: initialNotes
    } : undefined;

    addNewStockItem(newItemData, initialStockPayload);

    const createdItemFull: StockItem = {
      ...newItemData,
      id: `item-${Date.now()}`,
      currentStock: initialStockPayload ? initialStockPayload.quantity : 0
    };

    if (onSuccess) {
      onSuccess(createdItemFull);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white border-4 border-black max-w-4xl w-full my-auto shadow-2xl space-y-4 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b-2 border-black bg-[#FDFCF8] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-black text-white rounded flex items-center justify-center font-black">
              +
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-[#1D1D1B]">
                ลงทะเบียนวัตถุดิบ & สินค้าใหม่ (Master SKU Registration)
              </h2>
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#345333]">
                สร้างรหัส SKU • กำหนดมาตรฐานอินทรีย์ • กำหนดสเปกบรรจุภัณฑ์
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-neutral-200 rounded text-black font-black cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Scrollable */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-left">
          {/* Quick Presets */}
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400 block mb-2">
              ⚡ พรีเซ็ตมาตรฐานโรงงาน (Quick Templates):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {QUICK_TEMPLATES.map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  className="p-2.5 bg-[#F9F9F4] hover:bg-[#F2F2EB] border border-black/30 rounded text-left transition cursor-pointer flex flex-col justify-between"
                >
                  <span className="text-xs font-black text-[#1D1D1B] block">{tpl.title}</span>
                  <span className="text-[10px] text-neutral-500 font-bold mt-1">
                    {tpl.supplier} • {tpl.cost}บ./{tpl.unit}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border-2 border-red-500 text-red-700 text-xs font-black">
              {errorMsg}
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} id="add-material-form" className="space-y-4">
            {/* Category Selection Tabs */}
            <div>
              <label className="text-[11px] font-black uppercase block mb-1.5">
                หมวดหมู่สินค้า/วัตถุดิบ (Category) <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'raw_material', label: '🌾 วัตถุดิบอินทรีย์สด/แห้ง' },
                  { id: 'processed_intermediate', label: '✨ แป้ง & ผงซูเปอร์ฟู้ด' },
                  { id: 'packaging', label: '📦 บรรจุภัณฑ์ (Packaging)' },
                  { id: 'finished_good', label: '🍝 พาสต้า Bulk / สินค้าขาย' }
                ].map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => handleCategoryChange(c.id as ItemCategory)}
                    className={`py-2 px-2.5 text-xs font-black uppercase rounded border-2 transition cursor-pointer text-center ${
                      category === c.id
                        ? 'bg-black text-white border-black shadow-xs'
                        : 'bg-white text-[#1D1D1B] border-black/20 hover:border-black'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SubCategory if Raw Material */}
            {category === 'raw_material' && (
              <div className="bg-[#F9F9F4] p-3 border border-black/30 space-y-2">
                <label className="text-[11px] font-black uppercase block">
                  ประเภทย่อยของผลผลิตเกษตรอินทรีย์:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'rice_paddy', label: '🌾 ข้าวเปลือก/ข้าวสาร' },
                    { id: 'vegetable', label: '🥬 ผักสด' },
                    { id: 'fruit', label: '🍌 ผลไม้' },
                    { id: 'herb', label: '🌿 สมุนไพร' },
                    { id: 'other', label: '📦 อื่นๆ' }
                  ].map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      onClick={() => setSubCategory(sub.id as RawSubCategory)}
                      className={`py-1 px-2 text-[11px] font-bold rounded border cursor-pointer ${
                        subCategory === sub.id
                          ? 'bg-[#345333] text-white border-black font-black'
                          : 'bg-white text-[#1D1D1B] border-black/20 hover:border-black'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Main Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  ชื่อวัตถุดิบ / สินค้า (ภาษาไทย) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ข้าวเปลือกหอมมะลิ 105 อินทรีย์"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  ชื่อภาษาอังกฤษ / ชนิดทางพฤกษศาสตร์
                </label>
                <input
                  type="text"
                  placeholder="เช่น Organic Jasmine 105 Paddy Rice"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  รหัส SKU (Item Code)
                </label>
                <input
                  type="text"
                  placeholder="เช่น RAW-PAD105-01"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-2 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  หน่วยนับ (Unit) <span className="text-red-500">*</span>
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-[#F9F9F4] border-2 border-black px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                >
                  <option value="กก.">กก. (กิโลกรัม)</option>
                  <option value="กรัม">กรัม</option>
                  <option value="ตัน">ตัน</option>
                  <option value="ใบ">ใบ</option>
                  <option value="ซอง">ซอง</option>
                  <option value="กล่อง">กล่อง</option>
                  <option value="แผ่น">แผ่น</option>
                  <option value="ชิ้น">ชิ้น</option>
                  <option value="ลัง">ลัง</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  ต้นทุนมาตรฐาน (บาท/{unit})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={costPerUnit}
                  onChange={(e) => setCostPerUnit(Number(e.target.value))}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-2 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase text-red-600 block mb-1">
                  จุดเตือนสต็อกขั้นต่ำ (Min Alert)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={minStockAlert}
                  onChange={(e) => setMinStockAlert(Number(e.target.value))}
                  className="w-full bg-[#F9F9F4] border-2 border-red-400 px-3 py-2 text-xs font-black font-mono text-red-900 focus:outline-none"
                />
              </div>
            </div>

            {/* Organic Standards (Multi-select) */}
            <div className="bg-[#F9F9F4] border-2 border-black p-3.5 space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-[#345333] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#345333]" />
                <span>มาตรฐานรับรองอินทรีย์ที่ได้รับ (เลือกได้มากกว่า 1 อย่าง):</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {ORGANIC_CERT_OPTIONS.map((opt) => {
                  const isChecked = selectedOrganicCerts.includes(opt.id);
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => toggleOrganicCert(opt.id)}
                      className={`px-2.5 py-1.5 text-xs font-bold text-left rounded border transition cursor-pointer flex items-center justify-between ${
                        isChecked
                          ? 'bg-[#345333] text-white border-black font-black'
                          : 'bg-white text-[#1D1D1B] border-black/20 hover:border-black'
                      }`}
                    >
                      <span className="truncate">{opt.id}</span>
                      <span>{isChecked ? '✓' : '+'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Packaging Specific Specs if packaging */}
            {category === 'packaging' && (
              <div className="bg-amber-50 border-2 border-amber-500 p-3.5 space-y-3">
                <h4 className="text-xs font-black uppercase text-amber-950 flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-amber-700" />
                  <span>ข้อมูลจำเพาะและสเปกบรรจุภัณฑ์ (Packaging Specs):</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900 block mb-1">
                      ขนาดบรรจุภัณฑ์ (Dimensions)
                    </label>
                    <input
                      type="text"
                      value={packagingSize}
                      onChange={(e) => setPackagingSize(e.target.value)}
                      placeholder="เช่น 14x20+4 cm"
                      className="w-full bg-white border border-amber-400 px-2.5 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900 block mb-1">
                      สเปกวัสดุ & ความหนา
                    </label>
                    <input
                      type="text"
                      value={packagingSpec}
                      onChange={(e) => setPackagingSpec(e.target.value)}
                      placeholder="เช่น Kraft 350gsm / Foil 120mic"
                      className="w-full bg-white border border-amber-400 px-2.5 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-amber-900 block mb-1">
                      โรงงานผู้ผลิต / แหล่งที่มา
                    </label>
                    <input
                      type="text"
                      value={packagingSourceOrigin}
                      onChange={(e) => setPackagingSourceOrigin(e.target.value)}
                      placeholder="เช่น โรงงานสมุทรปราการ"
                      className="w-full bg-white border border-amber-400 px-2.5 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Storage & Supplier */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  ตำแหน่งจัดเก็บในโรงงาน / ไซโล
                </label>
                <input
                  type="text"
                  value={storageLocation}
                  onChange={(e) => setStorageLocation(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase block mb-1">
                  แหล่งปลูก / ฟาร์มต้นทาง / ซัพพลายเออร์
                </label>
                <input
                  type="text"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full bg-[#F9F9F4] border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                />
              </div>
            </div>

            {/* Inward Stocking & Moisture Control Section (ตามคำขอ: เพิ่มจำนวนและวันที่รับเข้า + ความชื้นข้าวไม่เกิน 14%) */}
            <div className="bg-[#EBF3EC] border-2 border-[#345333] p-4 rounded space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recordInitialStock}
                    onChange={(e) => setRecordInitialStock(e.target.checked)}
                    className="w-4 h-4 accent-[#345333]"
                  />
                  <span className="text-xs font-black uppercase text-[#1D1D1B]">
                    📥 บันทึกยอดรับเข้าสต็อกเริ่มต้นทันที (Initial Stock Inward)
                  </span>
                </label>
                <span className="text-[10px] bg-[#345333] text-white px-2 py-0.5 rounded font-black tracking-wide">
                  ✓ ตรวจสอบย้อนกลับ (Traceability)
                </span>
              </div>

              {recordInitialStock && (
                <div className="pt-2 border-t border-[#345333]/30 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-black uppercase text-[#1D1D1B] block mb-1">
                        จำนวนที่รับเข้า ({unit}) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        required={recordInitialStock}
                        value={initialQuantity}
                        onChange={(e) => setInitialQuantity(Number(e.target.value))}
                        className="w-full bg-white border-2 border-black px-3 py-1.5 text-xs font-black font-mono text-[#1D1D1B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-[#1D1D1B] block mb-1">
                        วันที่รับเข้า (Received Date) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        required={recordInitialStock}
                        value={initialReceivedDate}
                        onChange={(e) => setInitialReceivedDate(e.target.value)}
                        className="w-full bg-white border-2 border-black px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-[#1D1D1B] block mb-1">
                        รหัสล็อตรับเข้า (Initial Lot Number) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required={recordInitialStock}
                        value={initialLotNumber}
                        onChange={(e) => setInitialLotNumber(e.target.value)}
                        className="w-full bg-white border-2 border-black px-3 py-1.5 text-xs font-bold font-mono text-[#1D1D1B] focus:outline-none"
                      />
                    </div>
                  </div>

                  {category !== 'packaging' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10px] font-black uppercase text-[#1D1D1B]">
                            ความชื้นจริงที่ตรวจวัด (% Moisture)
                          </label>
                          <span className="text-[9px] font-black text-[#345333] bg-white px-1.5 py-0.5 rounded border border-[#345333]/30">
                            มาตรฐานข้าว: ไม่เกิน 14.0%
                          </span>
                        </div>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={initialMoisture || ''}
                          onChange={(e) => setInitialMoisture(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="เช่น 12.8"
                          className={`w-full bg-white border-2 px-3 py-1.5 text-xs font-bold font-mono focus:outline-none ${
                            initialMoisture && initialMoisture > 14.0
                              ? 'border-amber-500 text-amber-900 bg-amber-50'
                              : 'border-black text-[#1D1D1B]'
                          }`}
                        />
                        {initialMoisture && initialMoisture > 14.0 && (
                          <p className="text-[10px] font-bold text-amber-700 mt-1">
                            ⚠️ ความชื้น {initialMoisture}% เกินเกณฑ์มาตรฐานข้าว (ไม่เกิน 14.0%) ระบบจะบันทึกสถานะ QC เป็น Warning
                          </p>
                        )}
                        {initialMoisture && initialMoisture <= 14.0 && (
                          <p className="text-[10px] font-bold text-[#345333] mt-1">
                            ✓ ความชื้นผ่านเกณฑ์มาตรฐานโรงงาน (&le; 14.0%)
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="text-[10px] font-black uppercase text-[#1D1D1B] block mb-1">
                          หมายเหตุการรับเข้า (Notes / Remark)
                        </label>
                        <input
                          type="text"
                          value={initialNotes}
                          onChange={(e) => setInitialNotes(e.target.value)}
                          placeholder="ระบุข้อสังเกตเพิ่มเติม"
                          className="w-full bg-white border border-black/40 px-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t-2 border-black bg-[#FDFCF8] flex items-center justify-between gap-3 flex-shrink-0">
          <div className="text-[10px] text-neutral-500 font-bold hidden sm:block">
            * หลังจากลงทะเบียนแล้ว สามารถไปที่เมนู 02. เพื่อตรวจรับเข้าสต็อกจริงได้ทันที
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 bg-neutral-200 hover:bg-neutral-300 text-black font-black text-xs uppercase rounded cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="add-material-form"
              className="flex-1 sm:flex-initial px-6 py-2 bg-[#345333] hover:bg-[#284127] text-white font-black text-xs uppercase tracking-wider rounded border-2 border-black cursor-pointer shadow-md"
            >
              + บันทึกทะเบียน SKU [Enter]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
