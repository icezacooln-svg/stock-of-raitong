export type ItemCategory = 
  | 'raw_material'              // วัตถุดิบสด/แห้ง (ข้าวเปลือก, ข้าวสาร, ผัก, ผลไม้, สมุนไพร)
  | 'processed_intermediate'   // วัตถุดิบแปรรูป/แป้งบดละเอียด (แป้งกล้วย, ผงผักเคล, แป้งบีทรูท, แป้งข้าว)
  | 'packaging'                // บรรจุภัณฑ์ (ซอง, กล่อง, สติกเกอร์, ซีล)
  | 'finished_good';           // สินค้าสำเร็จรูป / พาสต้า Bulk / ข้าวสารแพ็กเกจ

export type RawSubCategory = 
  | 'rice_paddy'              // ข้าวเปลือก (สำหรับสี/แปรรูป)
  | 'rice_milled'             // ข้าวสารอินทรีย์สายพันธุ์ต่างๆ
  | 'vegetable'               // ผักอินทรีย์ (เคล, ผักโขม, ฟักทอง)
  | 'fruit'                   // ผลไม้อินทรีย์ (กล้วยน้ำว้า, มะม่วงหิมพานต์)
  | 'herb'                    // สมุนไพรอินทรีย์ (ขมิ้นชัน, อัญชัน, ใบเตย)
  | 'packaging_material'      // ซองคราฟท์, สติกเกอร์, ลังบรรจุ, ถุงสุญญากาศ
  | 'processed_flour'         // แป้งข้าว, ผงผักผลไม้บด 120 Mesh
  | 'pasta_bulk'              // พาสต้าอบแห้ง (ยังไม่บรรจุกล่อง)
  | 'pasta_finished'          // พาสต้าบรรจุกล่อง/ซองสำเร็จรูป
  | 'other';

export const ORGANIC_CERT_OPTIONS = [
  { id: 'ปรับเปลี่ยน', label: 'ปรับเปลี่ยน (In Conversion)', badgeColor: 'bg-amber-100 text-amber-900 border-amber-400' },
  { id: 'IFOAM', label: 'IFOAM Standard', badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-400' },
  { id: 'EU', label: 'EU Organic (ยุโรป)', badgeColor: 'bg-blue-100 text-blue-900 border-blue-400' },
  { id: 'COR', label: 'COR (Canada Organic Regime)', badgeColor: 'bg-red-100 text-red-900 border-red-400' },
  { id: 'FT', label: 'FT (Fair Trade / การค้าเป็นธรรม)', badgeColor: 'bg-purple-100 text-purple-900 border-purple-400' },
  { id: 'Organic Thailand', label: 'Organic Thailand (มกษ.)', badgeColor: 'bg-green-100 text-green-900 border-green-400' },
  { id: 'USDA Organic', label: 'USDA Organic (สหรัฐอเมริกา)', badgeColor: 'bg-teal-100 text-teal-900 border-teal-400' },
  { id: 'PGS Organic', label: 'PGS เกษตรอินทรีย์แบบมีส่วนร่วม', badgeColor: 'bg-lime-100 text-lime-900 border-lime-400' }
] as const;

export type OrganicCertification = 
  | 'ปรับเปลี่ยน'
  | 'IFOAM'
  | 'EU'
  | 'COR'
  | 'FT'
  | 'Organic Thailand'
  | 'USDA Organic'
  | 'PGS Organic'
  | string;

export interface StockItem {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  category: ItemCategory;
  subCategory: RawSubCategory;
  unit: string;                     // กก., กรัม, ซอง, กล่อง, แผ่น, ม้วน
  currentStock: number;
  minStockAlert: number;            // จุดเตือนสต็อกต่ำ (Trigger Alert)
  costPerUnit: number;              // บาท
  storageLocation: string;          // เช่น ไซโลข้าว A1, ห้องเย็น C2 (4°C), คลังบรรจุภัณฑ์ B3
  organicCertifications: string[];  // รองรับเลือกได้มากกว่า 1 มาตรฐาน เช่น ["ปรับเปลี่ยน", "IFOAM", "EU", "COR", "FT"]
  organicCertification?: string;    // backward compat
  supplier: string;                 // วิสาหกิจชุมชน/สหกรณ์/ฟาร์มต้นทาง/ผู้ผลิตบรรจุภัณฑ์
  qrBarcode: string;
  moistureStandardMax?: number;     // % ความชื้นมาตรฐาน (เช่น ข้าว < 14%, แป้ง < 12%)
  shelfLifeDays?: number;
  description?: string;
  
  // เฉพาะ Packaging Spec
  packagingSize?: string;           // เช่น "14 x 20 x 4 ซม.", "250 กรัม", "1 กิโลกรัม", "กล่อง 24 ซอง"
  packagingSpec?: string;           // เช่น "ซองฟอยล์ Barrier หนา 120 micron เคลือบฟู้ดเกรด", "กล่องลูกฟูก 3 ชั้น KS170"
  packagingSourceOrigin?: string;   // โรงงานผู้ผลิต/แหล่งที่มา
  lastInspectionStatus?: 'perfect' | 'has_defect';
}

export type MovementType = 
  | 'receive'              // รับเข้าวัตถุดิบ/บรรจุภัณฑ์
  | 'rice_milling_issue'   // เบิกข้าวเปลือกเข้าโรงสี
  | 'rice_milling_yield'   // รับข้าวสารคัดเกรด/ปลายข้าว/รำข้าว เข้าสต็อก
  | 'color_sorting_issue'  // เบิกข้าวกล้อง/ข้าวสารเข้าเครื่องยิงสี
  | 'color_sorting_yield'  // รับข้าวคัดเกรด A และข้าวน้ำนม เข้าสต็อก
  | 'milling_issue'        // เบิกเข้าเครื่องบดแป้ง
  | 'milling_yield'        // รับแป้งผงที่บดเสร็จเข้าสต็อก
  | 'production_issue'     // เบิกแป้ง/ผงผัก เข้าไลน์ผลิตพาสต้า (ปรับสูตรได้ - ยังไม่ตัดบรรจุภัณฑ์)
  | 'production_receive'   // รับพาสต้า Bulk เข้าสต็อก
  | 'sales_dispatch'       // เบิกสินค้าสำเร็จรูปตัดขาย + ตัดสต็อกบรรจุภัณฑ์ (ถุง/กล่อง)
  | 'stock_adjust';        // ปรับยอดตรวจนับ/สูญเสีย

export interface StockMovement {
  id: string;
  timestamp: string;               // ISO String
  date: string;                    // วันที่บันทึก YYYY-MM-DD
  type: MovementType;
  itemId: string;
  itemName: string;
  itemCategory: ItemCategory;
  lotNumber: string;               // เลข Lot (เช่น LOT-JAS105-260817-01)
  quantity: number;                // ค่าบวกสำหรับรับเข้า, ค่าลบสำหรับตัดออก
  unit: string;
  referenceCode: string;           // PO-xx, BATCH-xx, SO-xx
  operatorName: string;            // พนักงาน/หัวหน้ากะ
  notes?: string;
  costPerUnit?: number;
  totalCost?: number;
  customerOrDestination?: string;  // สำหรับตัดขาย หรือ จุดใช้งาน
  salesChannel?: 'domestic' | 'shopee' | 'export'; // ช่องทางขาย: ในประเทศ / Shopee / ส่งออก
  salesRemark?: string;            // Remark หมายเหตุเฉพาะออเดอร์ตัดขาย
  orderTrackingNo?: string;        // เลขแทร็กกิ้ง Shopee / DO / Export B/L
  moistureActual?: number;         // % ความชื้นที่ตรวจวัด
  qualityStatus?: 'passed' | 'warning' | 'rejected';
  yieldPercentage?: number;        // กรณีแปรรูป/สีข้าว
  
  // รายละเอียดเพิ่มเติมสำหรับการตรวจสอบย้อนกลับ (Traceability)
  receivedDate?: string;           // วันที่รับเข้าจริง (ว/ด/ป)
  issueDate?: string;              // วันที่เบิกใช้งานจริง (ว/ด/ป)
  mfdDate?: string;                // วันที่ผลิต
  expDate?: string;                // วันหมดอายุ
  organicCerts?: string[];         // มาตรฐานอินทรีย์ที่เลือก (เช่น ปรับเปลี่ยน, IFOAM, EU, COR, FT)
  
  // รายละเอียดเฉพาะบรรจุภัณฑ์ (Packaging Inward & Inspection)
  packagingSize?: string;          // ขนาด เช่น 14x20 ซม.
  packagingSpec?: string;          // สเปกความหนา/วัสดุ
  packagingCondition?: 'perfect' | 'has_defect'; // สภาพความสมบูรณ์
  packagingDefectQty?: number;     // จำนวนบรรจุภัณฑ์ที่ชำรุดเสียหาย
  packagingDefectReason?: string;  // เหตุผลการชำรุด (เช่น กล่องเปียกชื้น, รอยฉีกขาด)
  packagingSource?: string;        // แหล่งที่มา/ผู้ผลิต
  
  // รายละเอียดการตัดบรรจุภัณฑ์ตอนตัดขาย (Deducted Packaging in Sales)
  deductedPackagingItems?: {
    packagingItemId: string;
    packagingItemName: string;
    quantityUsed: number;
    unit: string;
  }[];
  
  // Traceability: Lot ต้นทางที่นำมาใช้
  traceLotOrigins?: {
    itemId: string;
    itemName: string;
    lotNumber: string;
    usedQty: number;
    unit: string;
  }[];
}

export interface CustomRecipeIngredient {
  itemId: string;
  itemName: string;
  category: ItemCategory;
  quantity: number;                // ปริมาณที่ใช้ในแบตช์นี้ (เช่น แป้งข้าว 80 กก., แป้งกล้วย 15 กก., ผงเคล 5 กก.)
  unit: string;
  lotNumber?: string;
}

export interface ProductionRecipe {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  outputItemId: string;
  outputItemName: string;
  standardBatchOutput: number;     // จำนวนผลผลิตที่ได้ต่อ Batch (กก. หรือ ถุง Bulk)
  standardBatchUnit: string;       // กก.
  ingredients: {
    itemId: string;
    itemName: string;
    requiredQtyPerBatch: number;
    unit: string;
    isPackaging?: boolean;
  }[];
  preparationLossEstPercent: number; // % สูญเสียโดยประมาณ
  instructions: string[];
}

export interface RiceMillingRecord {
  id: string;
  batchNo: string;
  date: string;                    // วันที่สีข้าว
  paddyItemId: string;             // ข้าวเปลือกต้นทาง
  paddyItemName: string;
  paddyLotNumber: string;          // Lot ข้าวเปลือก
  paddyInputQty: number;           // กก. ข้าวเปลือกที่ป้อน
  paddyUnit: string;
  milledRiceItemId: string;        // ข้าวสาร/ข้าวกล้องปลายทาง
  milledRiceItemName: string;
  milledRiceLotNumber: string;     // Lot ข้าวสาร/ข้าวกล้องที่ได้ใหม่
  milledRiceOutputQty: number;     // กก. ข้าวสาร/ข้าวกล้อง
  brokenRiceOutputQty: number;     // กก. ข้าวท่อน/ปลายข้าว
  riceBranOutputQty: number;       // กก. รำข้าวอินทรีย์
  huskOutputQty: number;           // กก. แกลบ
  lossQty?: number;                // กก. สูญเสียจากการสี
  yieldPercentage: number;         // % ข้าวสาร/ข้าวกล้องเต็มเมล็ด
  operator: string;
  machineId: string;
  notes?: string;
}

export interface ColorSortingRecord {
  id: string;
  batchNo: string;
  date: string;                    // วันที่ยิงสี
  inputRiceItemId: string;         // ข้าวต้นทางที่นำมายิงสี (เช่น ข้าวกล้องหอมมะลิ 105, ข้าวไรซ์เบอร์รี่)
  inputRiceItemName: string;
  inputRiceLotNumber: string;      // Lot ข้าวต้นทาง
  inputQty: number;                // กก. ข้าวที่ป้อนเข้าเครื่องยิงสี
  inputUnit: string;
  
  // Output 1: ข้าวคัดเกรดพรีเมียม / เมล็ดสมบูรณ์
  sortedGradeAItemId: string;
  sortedGradeAItemName: string;
  sortedGradeALotNumber: string;
  sortedGradeAOutputQty: number;
  
  // Output 2: ข้าวน้ำนมอินทรีย์ที่คัดแยกได้ (Young Milk Rice)
  youngMilkRiceItemId?: string;
  youngMilkRiceItemName?: string;
  youngMilkRiceLotNumber?: string;
  youngMilkRiceOutputQty: number;
  
  // Output 3: เมล็ดเสียคัดทิ้ง / เมล็ดด่างดำ / สิ่งเจือปน
  rejectedDefectQty: number;
  
  yieldPercentage: number;         // % ข้าวเกรด A + ข้าวน้ำนม
  operator: string;
  machineId: string;
  notes?: string;
}

export interface MillingRecord {
  id: string;
  batchNo: string;
  date: string;
  inputItemId: string;
  inputItemName: string;
  inputQty: number;
  inputUnit: string;
  outputItemId: string;
  outputItemName: string;
  actualOutputQty: number;
  outputUnit: string;
  wasteQty: number;
  yieldPercentage: number;
  operator: string;
  machineId: string;
  notes?: string;
}

export interface LowStockAlertItem {
  item: StockItem;
  shortage: number;
  urgency: 'critical' | 'warning';
}

export interface FactoryShift {
  id: string;
  name: string;
  supervisor: string;
  date: string;
}
