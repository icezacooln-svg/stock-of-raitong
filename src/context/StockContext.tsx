import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  StockItem, 
  StockMovement, 
  ProductionRecipe, 
  MillingRecord, 
  RiceMillingRecord,
  ColorSortingRecord,
  LowStockAlertItem,
  MovementType,
  ItemCategory,
  CustomRecipeIngredient
} from '../types';
import { 
  INITIAL_STOCK_ITEMS, 
  INITIAL_RECIPES, 
  INITIAL_MILLING_RECORDS, 
  INITIAL_RICE_MILLING_RECORDS,
  INITIAL_COLOR_SORTING_RECORDS,
  INITIAL_STOCK_MOVEMENTS 
} from '../mockData';

export interface ReceiveGoodsPayload {
  itemId: string;
  quantity: number;
  lotNumber: string;
  referenceCode: string;
  operatorName: string;
  costPerUnit: number;
  supplier: string;
  receivedDate?: string;
  mfdDate?: string;
  expDate?: string;
  moistureActual?: number;
  notes?: string;
  storageLocation?: string;
  organicCerts?: string[];
  
  // เฉพาะ Packaging
  packagingSize?: string;
  packagingSpec?: string;
  packagingSource?: string;
  packagingCondition?: 'perfect' | 'has_defect';
  packagingDefectQty?: number;
  packagingDefectReason?: string;
}

export interface RiceMillingPayload {
  paddyItemId: string;
  paddyLotNumber: string;
  paddyInputQty: number;
  milledRiceItemId: string;
  milledRiceLotNumber: string;
  milledRiceOutputQty: number;
  brokenRiceOutputQty: number;
  riceBranOutputQty: number;
  huskOutputQty: number;
  lossQty?: number;
  operatorName: string;
  machineId: string;
  date?: string;
  notes?: string;
}

export interface ColorSortingPayload {
  inputRiceItemId: string;
  inputRiceLotNumber: string;
  inputQty: number;
  sortedGradeAItemId: string;
  sortedGradeALotNumber: string;
  sortedGradeAOutputQty: number;
  youngMilkRiceItemId?: string;
  youngMilkRiceLotNumber?: string;
  youngMilkRiceOutputQty: number;
  rejectedDefectQty: number;
  operatorName: string;
  machineId: string;
  date?: string;
  notes?: string;
}

export interface MillingPayload {
  inputItemId: string;
  inputQty: number;
  outputItemId: string;
  actualOutputQty: number;
  operatorName: string;
  machineId: string;
  lotNumber?: string;
  date?: string;
  notes?: string;
}

export interface CustomProductionBatchPayload {
  recipeId?: string;
  outputItemId: string;
  outputQty: number;               // กิโลกรัม พาสต้า Bulk
  batchLotNumber: string;
  referenceCode: string;
  operatorName: string;
  productionDate: string;
  issueDate: string;
  ingredients: CustomRecipeIngredient[]; // รายการแป้งและผงที่เบิกใช้จริง
  notes?: string;
}

export interface DispatchSalesPayload {
  itemId: string;
  productQtyToDeduct: number;      // ปริมาณสินค้าที่ตัดออก (เช่น 25 กก.)
  customerName: string;
  unitPrice: number;
  referenceCode: string;
  operatorName: string;
  dispatchDate: string;
  lotNumber?: string;
  notes?: string;
  
  // ช่องทางขายและ Remark ตามคำขอของผู้ใช้:
  salesChannel?: 'domestic' | 'shopee' | 'export';
  salesRemark?: string;
  orderTrackingNo?: string;
  
  // ตัดสต็อกบรรจุภัณฑ์ที่ใช้ในออเดอร์นี้
  deductPackagingList?: {
    packagingItemId: string;
    quantityUsed: number;
  }[];
}

export interface StockAdjustPayload {
  itemId: string;
  newStockQty: number;
  reason: string;
  operatorName: string;
}

interface StockContextType {
  items: StockItem[];
  movements: StockMovement[];
  recipes: ProductionRecipe[];
  millingRecords: MillingRecord[];
  riceMillingRecords: RiceMillingRecord[];
  colorSortingRecords: ColorSortingRecord[];
  lowStockAlerts: LowStockAlertItem[];
  currentOperator: string;
  setCurrentOperator: (name: string) => void;
  savedOperators: string[];
  addSavedOperator: (name: string) => void;
  removeSavedOperator: (name: string) => void;
  
  // Actions
  receiveGoods: (payload: ReceiveGoodsPayload) => { success: boolean; message: string };
  executeRiceMilling: (payload: RiceMillingPayload) => { success: boolean; message: string };
  executeColorSorting: (payload: ColorSortingPayload) => { success: boolean; message: string };
  executeMilling: (payload: MillingPayload) => { success: boolean; message: string };
  executeProduction: (payload: CustomProductionBatchPayload) => { success: boolean; message: string };
  executeDispatchSales: (payload: DispatchSalesPayload) => { success: boolean; message: string };
  adjustStockQuantity: (payload: StockAdjustPayload) => { success: boolean; message: string };
  addNewStockItem: (item: Omit<StockItem, 'id'>, initialStock?: { quantity: number; receivedDate: string; lotNumber: string; moistureActual?: number; notes?: string }) => void;
  updateStockItem: (item: StockItem) => void;
  deleteStockItem: (itemId: string) => { success: boolean; message: string };
  addNewRecipe: (recipe: Omit<ProductionRecipe, 'id'>) => void;
  resetToDefaultData: () => void;
  clearAllStockToZero: () => void;
  clearAllDataToBlank: () => void;
  
  // Helpers
  getItemById: (id: string) => StockItem | undefined;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

const LOCAL_STORAGE_ITEMS_KEY = 'organic_factory_items_v4_clean';
const LOCAL_STORAGE_MOVEMENTS_KEY = 'organic_factory_movements_v4_clean';
const LOCAL_STORAGE_RECIPES_KEY = 'organic_factory_recipes_v4_clean';
const LOCAL_STORAGE_MILLING_KEY = 'organic_factory_milling_v4_clean';
const LOCAL_STORAGE_RICE_MILLING_KEY = 'organic_factory_rice_milling_v4_clean';
const LOCAL_STORAGE_COLOR_SORTING_KEY = 'organic_factory_color_sorting_v4_clean';
const LOCAL_STORAGE_OPERATOR_KEY = 'raitong_operator_name_v1';
const LOCAL_STORAGE_SAVED_OPERATORS_KEY = 'raitong_saved_operators_v1';

export const StockProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Purge legacy storage keys from previous iterations if any
  useEffect(() => {
    const legacyKeys = [
      'organic_factory_items_v3',
      'organic_factory_movements_v3',
      'organic_factory_recipes_v3',
      'organic_factory_milling_v3',
      'organic_factory_rice_milling_v3',
      'organic_factory_color_sorting_v3',
      'organic_factory_items_v2',
      'organic_factory_items_v1'
    ];
    legacyKeys.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        // ignore
      }
    });
  }, []);

  const [items, setItems] = useState<StockItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ITEMS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Guarantee that initial stock items all start at 0 stock
    return INITIAL_STOCK_ITEMS.map((item) => ({ ...item, currentStock: 0 }));
  });

  const [movements, setMovements] = useState<StockMovement[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MOVEMENTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_STOCK_MOVEMENTS || [];
  });

  const [recipes, setRecipes] = useState<ProductionRecipe[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_RECIPES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_RECIPES;
  });

  const [millingRecords, setMillingRecords] = useState<MillingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MILLING_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MILLING_RECORDS || [];
  });

  const [riceMillingRecords, setRiceMillingRecords] = useState<RiceMillingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_RICE_MILLING_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_RICE_MILLING_RECORDS || [];
  });

  const [colorSortingRecords, setColorSortingRecords] = useState<ColorSortingRecord[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_COLOR_SORTING_KEY);
    return saved ? JSON.parse(saved) : INITIAL_COLOR_SORTING_RECORDS;
  });

  const [currentOperator, setCurrentOperator] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_OPERATOR_KEY);
      if (saved && !saved.includes('สมศักดิ์') && !saved.includes('วิชัย')) {
        return saved;
      }
    } catch (e) {
      console.error(e);
    }
    return '';
  });

  const [savedOperators, setSavedOperators] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SAVED_OPERATORS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((op: string) => typeof op === 'string' && !op.includes('สมศักดิ์') && !op.includes('วิชัย') && !op.includes('ชาญชัย'));
        }
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const addSavedOperator = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSavedOperators((prev) => {
      const filtered = prev.filter((p) => p !== trimmed);
      const updated = [trimmed, ...filtered];
      try {
        localStorage.setItem(LOCAL_STORAGE_SAVED_OPERATORS_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const removeSavedOperator = (name: string) => {
    setSavedOperators((prev) => {
      const updated = prev.filter((p) => p !== name);
      try {
        localStorage.setItem(LOCAL_STORAGE_SAVED_OPERATORS_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_ITEMS_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_MOVEMENTS_KEY, JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_RECIPES_KEY, JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_MILLING_KEY, JSON.stringify(millingRecords));
  }, [millingRecords]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_RICE_MILLING_KEY, JSON.stringify(riceMillingRecords));
  }, [riceMillingRecords]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_COLOR_SORTING_KEY, JSON.stringify(colorSortingRecords));
  }, [colorSortingRecords]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_OPERATOR_KEY, currentOperator);
  }, [currentOperator]);

  // Compute Low Stock Alerts
  const lowStockAlerts: LowStockAlertItem[] = items
    .filter((item) => item.currentStock <= item.minStockAlert)
    .map((item) => ({
      item,
      shortage: item.minStockAlert - item.currentStock,
      urgency: item.currentStock <= item.minStockAlert * 0.5 ? 'critical' : 'warning'
    }));

  const getItemById = (id: string) => items.find((i) => i.id === id);

  // 1. รับเข้าวัตถุดิบและบรรจุภัณฑ์ (RECEIVE GOODS)
  const receiveGoods = (payload: ReceiveGoodsPayload) => {
    const targetItem = items.find((i) => i.id === payload.itemId);
    if (!targetItem) {
      return { success: false, message: 'ไม่พบรายการสินค้าในระบบ' };
    }

    // กฎโรงงาน: การรับเข้าไม่มีการรับเข้าสินค้าสำเร็จรูป (No Finished Goods Inward)
    if (targetItem.category === 'finished_good') {
      return { 
        success: false, 
        message: 'ไม่อนุญาตให้รับเข้าสินค้าสำเร็จรูปผ่านหน้ารับเข้า! สินค้าสำเร็จรูปจะเกิดจากการผลิตและแปรรูปเท่านั้น' 
      };
    }

    const defectQty = payload.packagingDefectQty || 0;
    const actualUsableQty = Math.max(0, payload.quantity - defectQty);
    const todayStr = payload.receivedDate || new Date().toISOString().split('T')[0];

    // Determine Quality Status
    let qualityStatus: 'passed' | 'warning' | 'rejected' = 'passed';
    if (payload.packagingCondition === 'has_defect') {
      qualityStatus = defectQty >= payload.quantity ? 'rejected' : 'warning';
    } else if (payload.moistureActual && targetItem.moistureStandardMax && payload.moistureActual > targetItem.moistureStandardMax) {
      qualityStatus = 'warning';
    }

    // Update Stock Item
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === payload.itemId) {
          return {
            ...item,
            currentStock: item.currentStock + actualUsableQty,
            costPerUnit: payload.costPerUnit > 0 ? payload.costPerUnit : item.costPerUnit,
            storageLocation: payload.storageLocation || item.storageLocation,
            supplier: payload.supplier || item.supplier,
            organicCertifications: payload.organicCerts && payload.organicCerts.length > 0 
              ? payload.organicCerts 
              : item.organicCertifications,
            packagingSize: payload.packagingSize || item.packagingSize,
            packagingSpec: payload.packagingSpec || item.packagingSpec,
            packagingSourceOrigin: payload.packagingSource || item.packagingSourceOrigin,
            lastInspectionStatus: payload.packagingCondition === 'has_defect' ? 'has_defect' : 'perfect'
          };
        }
        return item;
      })
    );

    // Create Movement Record
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'receive',
      itemId: targetItem.id,
      itemName: targetItem.name,
      itemCategory: targetItem.category,
      lotNumber: payload.lotNumber,
      quantity: actualUsableQty,
      unit: targetItem.unit,
      referenceCode: payload.referenceCode,
      operatorName: payload.operatorName || currentOperator,
      costPerUnit: payload.costPerUnit,
      totalCost: actualUsableQty * payload.costPerUnit,
      receivedDate: todayStr,
      mfdDate: payload.mfdDate,
      expDate: payload.expDate,
      organicCerts: payload.organicCerts || targetItem.organicCertifications,
      moistureActual: payload.moistureActual,
      qualityStatus,
      packagingSize: payload.packagingSize,
      packagingSpec: payload.packagingSpec,
      packagingCondition: payload.packagingCondition,
      packagingDefectQty: defectQty,
      packagingDefectReason: payload.packagingDefectReason,
      packagingSource: payload.packagingSource,
      notes: payload.notes
    };

    setMovements((prev) => [newMovement, ...prev]);

    let feedbackMsg = `รับเข้า ${targetItem.name} จำนวน ${actualUsableQty} ${targetItem.unit} (Lot: ${payload.lotNumber}) เรียบร้อย`;
    if (defectQty > 0) {
      feedbackMsg += ` [ตรวจพบชำรุด ${defectQty} ${targetItem.unit} บันทึกรายงาน QC แล้ว]`;
    }
    return { success: true, message: feedbackMsg };
  };

  // 2. สีข้าว (RICE MILLING: ข้าวเปลือก -> ข้าวสาร/ข้าวกล้อง + ข้าวหัก/ปลายข้าว + รำข้าว + แกลบ)
  const executeRiceMilling = (payload: RiceMillingPayload) => {
    const paddy = items.find((i) => i.id === payload.paddyItemId);
    const milled = items.find((i) => i.id === payload.milledRiceItemId);

    if (!paddy || !milled) {
      return { success: false, message: 'ไม่พบข้อมูลข้าวเปลือกหรือข้าวสารที่เลือก' };
    }

    if (paddy.currentStock < payload.paddyInputQty) {
      return {
        success: false,
        message: `สต็อกข้าวเปลือกไม่พอ! ${paddy.name} มีคงเหลือ ${paddy.currentStock} ${paddy.unit} (ต้องการสี ${payload.paddyInputQty} ${paddy.unit})`
      };
    }

    const todayStr = payload.date || new Date().toISOString().split('T')[0];
    const yieldPct = Number(((payload.milledRiceOutputQty / payload.paddyInputQty) * 100).toFixed(2));
    const batchNo = `RM-${Date.now().toString().slice(-6)}`;

    // Update Stock: Deduct Paddy, Add Milled/Brown Rice, Add Broken Rice & Rice Bran
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === payload.paddyItemId) {
          return { ...item, currentStock: Math.max(0, item.currentStock - payload.paddyInputQty) };
        }
        if (item.id === payload.milledRiceItemId) {
          return { ...item, currentStock: item.currentStock + payload.milledRiceOutputQty };
        }
        if (item.id === 'rice-by-broken' && payload.brokenRiceOutputQty > 0) {
          return { ...item, currentStock: item.currentStock + payload.brokenRiceOutputQty };
        }
        if (item.id === 'rice-by-bran' && payload.riceBranOutputQty > 0) {
          return { ...item, currentStock: item.currentStock + payload.riceBranOutputQty };
        }
        return item;
      })
    );

    // Save Rice Milling Record
    const newRecord: RiceMillingRecord = {
      id: `rm-${Date.now()}`,
      batchNo,
      date: todayStr,
      paddyItemId: paddy.id,
      paddyItemName: paddy.name,
      paddyLotNumber: payload.paddyLotNumber,
      paddyInputQty: payload.paddyInputQty,
      paddyUnit: paddy.unit,
      milledRiceItemId: milled.id,
      milledRiceItemName: milled.name,
      milledRiceLotNumber: payload.milledRiceLotNumber,
      milledRiceOutputQty: payload.milledRiceOutputQty,
      brokenRiceOutputQty: payload.brokenRiceOutputQty,
      riceBranOutputQty: payload.riceBranOutputQty,
      huskOutputQty: payload.huskOutputQty,
      lossQty: payload.lossQty || 0,
      yieldPercentage: yieldPct,
      operator: payload.operatorName || currentOperator,
      machineId: payload.machineId,
      notes: payload.notes
    };

    setRiceMillingRecords((prev) => [newRecord, ...prev]);

    // Issue Movement for Paddy
    const issueMov: StockMovement = {
      id: `mov-rm-in-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'rice_milling_issue',
      itemId: paddy.id,
      itemName: paddy.name,
      itemCategory: paddy.category,
      lotNumber: payload.paddyLotNumber,
      quantity: -payload.paddyInputQty,
      unit: paddy.unit,
      referenceCode: batchNo,
      operatorName: payload.operatorName || currentOperator,
      issueDate: todayStr,
      notes: `เบิกข้าวเปลือกเข้าโรงสี (${payload.machineId})`
    };

    // Yield Movement for Milled Rice
    const yieldMov: StockMovement = {
      id: `mov-rm-out-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'rice_milling_yield',
      itemId: milled.id,
      itemName: milled.name,
      itemCategory: milled.category,
      lotNumber: payload.milledRiceLotNumber,
      quantity: payload.milledRiceOutputQty,
      unit: milled.unit,
      referenceCode: batchNo,
      operatorName: payload.operatorName || currentOperator,
      receivedDate: todayStr,
      organicCerts: paddy.organicCertifications,
      yieldPercentage: yieldPct,
      qualityStatus: 'passed',
      traceLotOrigins: [
        { itemId: paddy.id, itemName: paddy.name, lotNumber: payload.paddyLotNumber, usedQty: payload.paddyInputQty, unit: paddy.unit }
      ],
      notes: `สีข้าวได้ ${milled.name} ${payload.milledRiceOutputQty} กก. (Yield ${yieldPct}%) ข้าวหัก/ท่อน ${payload.brokenRiceOutputQty} กก. รำ ${payload.riceBranOutputQty} กก.`
    };

    const movList: StockMovement[] = [yieldMov, issueMov];

    // Broken rice movement
    if (payload.brokenRiceOutputQty > 0) {
      movList.push({
        id: `mov-rm-broken-${Date.now()}`,
        timestamp: new Date().toISOString(),
        date: todayStr,
        type: 'rice_milling_yield',
        itemId: 'rice-by-broken',
        itemName: 'ข้าวท่อน & ปลายข้าวอินทรีย์ (Broken Rice)',
        itemCategory: 'raw_material',
        lotNumber: `LOT-BRK-${todayStr.replace(/-/g, '')}`,
        quantity: payload.brokenRiceOutputQty,
        unit: 'กก.',
        referenceCode: batchNo,
        operatorName: payload.operatorName || currentOperator,
        receivedDate: todayStr,
        notes: `ผลพลอยได้จากการสีข้าว (ปลายข้าว/ข้าวหักสำหรับบดแป้ง)`
      });
    }

    // Rice bran movement
    if (payload.riceBranOutputQty > 0) {
      movList.push({
        id: `mov-rm-bran-${Date.now()}`,
        timestamp: new Date().toISOString(),
        date: todayStr,
        type: 'rice_milling_yield',
        itemId: 'rice-by-bran',
        itemName: 'รำข้าวอินทรีย์สกัดเย็น (Organic Rice Bran)',
        itemCategory: 'raw_material',
        lotNumber: `LOT-BRAN-${todayStr.replace(/-/g, '')}`,
        quantity: payload.riceBranOutputQty,
        unit: 'กก.',
        referenceCode: batchNo,
        operatorName: payload.operatorName || currentOperator,
        receivedDate: todayStr,
        notes: `ผลพลอยได้รำข้าวอินทรีย์จากการสีข้าว`
      });
    }

    setMovements((prev) => [...movList, ...prev]);

    return {
      success: true,
      message: `สีข้าวสำเร็จ! ได้ ${milled.name} ${payload.milledRiceOutputQty} กก. (Lot: ${payload.milledRiceLotNumber}, Yield ${yieldPct}%) และข้าวหัก ${payload.brokenRiceOutputQty} กก.`
    };
  };

  // 2.1 เครื่องยิงสีคัดเกรด (COLOR SORTING: ยิงสีข้าวกล้อง/ข้าวสาร -> คัดแยกข้าวเกรด A + ข้าวน้ำนม + เมล็ดเสีย)
  const executeColorSorting = (payload: ColorSortingPayload) => {
    const inputRice = items.find((i) => i.id === payload.inputRiceItemId);
    const gradeARice = items.find((i) => i.id === payload.sortedGradeAItemId);
    const youngMilkRice = payload.youngMilkRiceItemId ? items.find((i) => i.id === payload.youngMilkRiceItemId) : undefined;

    if (!inputRice || !gradeARice) {
      return { success: false, message: 'ไม่พบรายการข้าวต้นทางหรือข้าวคัดเกรดปลายทาง' };
    }

    if (inputRice.currentStock < payload.inputQty) {
      return {
        success: false,
        message: `สต็อกข้าวต้นทางไม่พอสำหรับยิงสี! ${inputRice.name} คงเหลือ ${inputRice.currentStock} ${inputRice.unit} (ต้องการยิงสี ${payload.inputQty} ${inputRice.unit})`
      };
    }

    const todayStr = payload.date || new Date().toISOString().split('T')[0];
    const totalGoodOutput = payload.sortedGradeAOutputQty + payload.youngMilkRiceOutputQty;
    const yieldPct = Number(((totalGoodOutput / payload.inputQty) * 100).toFixed(2));
    const batchNo = `CS-${Date.now().toString().slice(-6)}`;

    // Update Stock: Deduct Input Rice, Add Grade A Rice, Add Young Milk Rice if any
    setItems((prev) =>
      prev.map((item) => {
        // If input and output are the same item ID (e.g. refining brown rice in place)
        if (item.id === payload.inputRiceItemId && item.id === payload.sortedGradeAItemId) {
          const netChange = payload.sortedGradeAOutputQty - payload.inputQty;
          return { ...item, currentStock: Math.max(0, item.currentStock + netChange) };
        }
        if (item.id === payload.inputRiceItemId) {
          return { ...item, currentStock: Math.max(0, item.currentStock - payload.inputQty) };
        }
        if (item.id === payload.sortedGradeAItemId) {
          return { ...item, currentStock: item.currentStock + payload.sortedGradeAOutputQty };
        }
        if (youngMilkRice && item.id === youngMilkRice.id && payload.youngMilkRiceOutputQty > 0) {
          return { ...item, currentStock: item.currentStock + payload.youngMilkRiceOutputQty };
        }
        return item;
      })
    );

    // Save Color Sorting Record
    const newRecord: ColorSortingRecord = {
      id: `cs-${Date.now()}`,
      batchNo,
      date: todayStr,
      inputRiceItemId: inputRice.id,
      inputRiceItemName: inputRice.name,
      inputRiceLotNumber: payload.inputRiceLotNumber,
      inputQty: payload.inputQty,
      inputUnit: inputRice.unit,
      sortedGradeAItemId: gradeARice.id,
      sortedGradeAItemName: gradeARice.name,
      sortedGradeALotNumber: payload.sortedGradeALotNumber,
      sortedGradeAOutputQty: payload.sortedGradeAOutputQty,
      youngMilkRiceItemId: youngMilkRice?.id,
      youngMilkRiceItemName: youngMilkRice?.name,
      youngMilkRiceLotNumber: payload.youngMilkRiceLotNumber,
      youngMilkRiceOutputQty: payload.youngMilkRiceOutputQty,
      rejectedDefectQty: payload.rejectedDefectQty,
      yieldPercentage: yieldPct,
      operator: payload.operatorName || currentOperator,
      machineId: payload.machineId,
      notes: payload.notes
    };

    setColorSortingRecords((prev) => [newRecord, ...prev]);

    // Issue Movement for Input Rice
    const issueMov: StockMovement = {
      id: `mov-cs-in-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'color_sorting_issue',
      itemId: inputRice.id,
      itemName: inputRice.name,
      itemCategory: inputRice.category,
      lotNumber: payload.inputRiceLotNumber,
      quantity: -payload.inputQty,
      unit: inputRice.unit,
      referenceCode: batchNo,
      operatorName: payload.operatorName || currentOperator,
      issueDate: todayStr,
      notes: `เบิกข้าวเข้าเครื่องยิงสี (${payload.machineId})`
    };

    // Yield Movement for Grade A Rice
    const yieldGradeAMov: StockMovement = {
      id: `mov-cs-out-gradeA-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'color_sorting_yield',
      itemId: gradeARice.id,
      itemName: gradeARice.name,
      itemCategory: gradeARice.category,
      lotNumber: payload.sortedGradeALotNumber,
      quantity: payload.sortedGradeAOutputQty,
      unit: gradeARice.unit,
      referenceCode: batchNo,
      operatorName: payload.operatorName || currentOperator,
      receivedDate: todayStr,
      organicCerts: inputRice.organicCertifications,
      yieldPercentage: yieldPct,
      qualityStatus: 'passed',
      traceLotOrigins: [
        { itemId: inputRice.id, itemName: inputRice.name, lotNumber: payload.inputRiceLotNumber, usedQty: payload.inputQty, unit: inputRice.unit }
      ],
      notes: `ยิงสีคัดเกรดได้ข้าวสมบูรณ์ ${payload.sortedGradeAOutputQty} กก. (Lot: ${payload.sortedGradeALotNumber})`
    };

    const movList: StockMovement[] = [yieldGradeAMov, issueMov];

    // Yield Movement for Young Milk Rice (ข้าวน้ำนม)
    if (youngMilkRice && payload.youngMilkRiceOutputQty > 0) {
      movList.push({
        id: `mov-cs-out-milk-${Date.now()}`,
        timestamp: new Date().toISOString(),
        date: todayStr,
        type: 'color_sorting_yield',
        itemId: youngMilkRice.id,
        itemName: youngMilkRice.name,
        itemCategory: youngMilkRice.category,
        lotNumber: payload.youngMilkRiceLotNumber || `LOT-MLK-${todayStr.replace(/-/g, '')}`,
        quantity: payload.youngMilkRiceOutputQty,
        unit: youngMilkRice.unit,
        referenceCode: batchNo,
        operatorName: payload.operatorName || currentOperator,
        receivedDate: todayStr,
        organicCerts: inputRice.organicCertifications,
        qualityStatus: 'passed',
        traceLotOrigins: [
          { itemId: inputRice.id, itemName: inputRice.name, lotNumber: payload.inputRiceLotNumber, usedQty: payload.inputQty, unit: inputRice.unit }
        ],
        notes: `ยิงสีคัดแยกข้าวน้ำนมอินทรีย์ออกจากข้าวกล้องได้สำเร็จ ${payload.youngMilkRiceOutputQty} กก.`
      });
    }

    setMovements((prev) => [...movList, ...prev]);

    let msg = `ยิงสีคัดเกรดสำเร็จ! ได้ข้าวเกรด A ${payload.sortedGradeAOutputQty} กก.`;
    if (payload.youngMilkRiceOutputQty > 0) {
      msg += ` และคัดแยกข้าวน้ำนมได้ ${payload.youngMilkRiceOutputQty} กก. (Lot: ${payload.youngMilkRiceLotNumber})`;
    }
    return { success: true, message: msg };
  };

  // 3. บดแป้ง & อบลมร้อน (FLOUR & SUPERFOOD MILLING)
  const executeMilling = (payload: MillingPayload) => {
    const input = items.find((i) => i.id === payload.inputItemId);
    const output = items.find((i) => i.id === payload.outputItemId);

    if (!input || !output) {
      return { success: false, message: 'ไม่พบรายการวัตถุดิบหรือแป้งที่เลือก' };
    }

    if (input.currentStock < payload.inputQty) {
      return {
        success: false,
        message: `สต็อกไม่พอ! ${input.name} มีคงเหลือ ${input.currentStock} ${input.unit} (ต้องการเบิก ${payload.inputQty} ${input.unit})`
      };
    }

    const todayStr = payload.date || new Date().toISOString().split('T')[0];
    const yieldPct = Number(((payload.actualOutputQty / payload.inputQty) * 100).toFixed(2));
    const wasteQty = Number(Math.max(0, payload.inputQty - payload.actualOutputQty).toFixed(2));
    const batchNo = `MIL-${Date.now().toString().slice(-6)}`;
    const outputLot = payload.lotNumber || `LOT-${output.code}-${todayStr.replace(/-/g, '')}`;

    // Update Stock
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === payload.inputItemId) {
          return { ...item, currentStock: Math.max(0, item.currentStock - payload.inputQty) };
        }
        if (item.id === payload.outputItemId) {
          return { ...item, currentStock: item.currentStock + payload.actualOutputQty };
        }
        return item;
      })
    );

    // Save Record
    const newRecord: MillingRecord = {
      id: `mil-${Date.now()}`,
      batchNo,
      date: todayStr,
      inputItemId: input.id,
      inputItemName: input.name,
      inputQty: payload.inputQty,
      inputUnit: input.unit,
      outputItemId: output.id,
      outputItemName: output.name,
      actualOutputQty: payload.actualOutputQty,
      outputUnit: output.unit,
      wasteQty,
      yieldPercentage: yieldPct,
      operator: payload.operatorName || currentOperator,
      machineId: payload.machineId,
      notes: payload.notes
    };
    setMillingRecords((prev) => [newRecord, ...prev]);

    // Movements
    const issueMov: StockMovement = {
      id: `mov-m-in-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'milling_issue',
      itemId: input.id,
      itemName: input.name,
      itemCategory: input.category,
      lotNumber: `LOT-RAW-${input.code}`,
      quantity: -payload.inputQty,
      unit: input.unit,
      referenceCode: batchNo,
      operatorName: payload.operatorName || currentOperator,
      issueDate: todayStr,
      notes: `เบิกเข้าเครื่องบด (${payload.machineId})`
    };

    const yieldMov: StockMovement = {
      id: `mov-m-out-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'milling_yield',
      itemId: output.id,
      itemName: output.name,
      itemCategory: output.category,
      lotNumber: outputLot,
      quantity: payload.actualOutputQty,
      unit: output.unit,
      referenceCode: batchNo,
      operatorName: payload.operatorName || currentOperator,
      receivedDate: todayStr,
      organicCerts: input.organicCertifications,
      yieldPercentage: yieldPct,
      qualityStatus: 'passed',
      notes: `บดแป้งได้ ${payload.actualOutputQty} ${output.unit} (Yield ${yieldPct}%)`
    };

    setMovements((prev) => [yieldMov, issueMov, ...prev]);

    return {
      success: true,
      message: `บดแป้ง ${output.name} สำเร็จ! ได้ผลผลิต ${payload.actualOutputQty} ${output.unit} (Yield ${yieldPct}%)`
    };
  };

  // 4. สั่งผลิตและตัดสต็อกวัตถุดิบ (PRODUCTION WITH CUSTOM FORMULATION - NO PACKAGING DEDUCTED HERE)
  const executeProduction = (payload: CustomProductionBatchPayload) => {
    const targetOutput = items.find((i) => i.id === payload.outputItemId);
    if (!targetOutput) {
      return { success: false, message: 'ไม่พบรายการผลิตภัณฑ์สำเร็จรูป/Bulk ที่จะรับเข้า' };
    }

    // ตรวจสอบสต็อกส่วนผสมทุกตัว
    for (const ing of payload.ingredients) {
      const stockItem = items.find((i) => i.id === ing.itemId);
      if (!stockItem) {
        return { success: false, message: `ไม่พบวัตถุดิบ ${ing.itemName} ในระบบคลัง` };
      }
      if (stockItem.currentStock < ing.quantity) {
        return {
          success: false,
          message: `สต็อก ${stockItem.name} ไม่พอ! คงเหลือ ${stockItem.currentStock} ${stockItem.unit} (ต้องการเบิก ${ing.quantity} ${stockItem.unit})`
        };
      }
    }

    const todayStr = payload.productionDate || new Date().toISOString().split('T')[0];
    const issueDateStr = payload.issueDate || todayStr;

    // ตัดสต็อกส่วนผสมแป้ง/ผง และ เพิ่มสต็อกสินค้า Bulk
    setItems((prev) =>
      prev.map((item) => {
        const matchingIng = payload.ingredients.find((ing) => ing.itemId === item.id);
        if (matchingIng) {
          return { ...item, currentStock: Math.max(0, item.currentStock - matchingIng.quantity) };
        }
        if (item.id === payload.outputItemId) {
          return { ...item, currentStock: item.currentStock + payload.outputQty };
        }
        return item;
      })
    );

    // บันทึก Movement สำหรับการเบิกส่วนผสมแต่ละตัว
    const issueMovements: StockMovement[] = payload.ingredients.map((ing) => {
      const it = items.find((i) => i.id === ing.itemId);
      return {
        id: `mov-prod-iss-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        timestamp: new Date().toISOString(),
        date: issueDateStr,
        type: 'production_issue',
        itemId: ing.itemId,
        itemName: ing.itemName,
        itemCategory: it?.category || 'processed_intermediate',
        lotNumber: ing.lotNumber || `LOT-${it?.code || 'ING'}`,
        quantity: -ing.quantity,
        unit: ing.unit,
        referenceCode: payload.referenceCode,
        operatorName: payload.operatorName || currentOperator,
        issueDate: issueDateStr,
        notes: `เบิกผสมสูตรผลิต ${targetOutput.name} (Batch: ${payload.batchLotNumber})`
      };
    });

    // บันทึก Movement รับสินค้า Bulk เข้าสต็อก พร้อม Trace Lot Origins
    const receiveMovement: StockMovement = {
      id: `mov-prod-rec-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'production_receive',
      itemId: targetOutput.id,
      itemName: targetOutput.name,
      itemCategory: targetOutput.category,
      lotNumber: payload.batchLotNumber,
      quantity: payload.outputQty,
      unit: targetOutput.unit,
      referenceCode: payload.referenceCode,
      operatorName: payload.operatorName || currentOperator,
      receivedDate: todayStr,
      issueDate: issueDateStr,
      qualityStatus: 'passed',
      traceLotOrigins: payload.ingredients.map((ing) => ({
        itemId: ing.itemId,
        itemName: ing.itemName,
        lotNumber: ing.lotNumber || 'LOT-AUTO',
        usedQty: ing.quantity,
        unit: ing.unit
      })),
      notes: `ผลิตสำเร็จ ${payload.outputQty} ${targetOutput.unit} ตามสูตรปรับแต่ง (ยังไม่ตัดบรรจุภัณฑ์ จะตัดเมื่อเบิกขาย)`
    };

    setMovements((prev) => [receiveMovement, ...issueMovements, ...prev]);

    return {
      success: true,
      message: `ผลิต ${targetOutput.name} สำเร็จ ${payload.outputQty} ${targetOutput.unit} (Lot: ${payload.batchLotNumber}) ตัดสต็อกแป้งเรียบร้อย!`
    };
  };

  // 5. เบิกสินค้าตัดขาย (SALES DISPATCH + DEDUCT PACKAGING HERE)
  const executeDispatchSales = (payload: DispatchSalesPayload) => {
    const targetItem = items.find((i) => i.id === payload.itemId);
    if (!targetItem) {
      return { success: false, message: 'ไม่พบรายการสินค้าที่จะเบิกตัดขาย' };
    }

    if (targetItem.currentStock < payload.productQtyToDeduct) {
      return {
        success: false,
        message: `สต็อก ${targetItem.name} ไม่พอสำหรับตัดขาย! คงเหลือ ${targetItem.currentStock} ${targetItem.unit} (ต้องการเบิก ${payload.productQtyToDeduct} ${targetItem.unit})`
      };
    }

    // ตรวจสอบสต็อกบรรจุภัณฑ์ที่จะตัดด้วย
    if (payload.deductPackagingList && payload.deductPackagingList.length > 0) {
      for (const pkg of payload.deductPackagingList) {
        const pkgItem = items.find((i) => i.id === pkg.packagingItemId);
        if (pkgItem && pkgItem.currentStock < pkg.quantityUsed) {
          return {
            success: false,
            message: `สต็อกบรรจุภัณฑ์ ${pkgItem.name} ไม่พอ! คงเหลือ ${pkgItem.currentStock} ${pkgItem.unit} (ต้องการใช้ ${pkg.quantityUsed} ${pkgItem.unit})`
          };
        }
      }
    }

    const todayStr = payload.dispatchDate || new Date().toISOString().split('T')[0];

    // ตัดสต็อกเนื้อสินค้า + ตัดสต็อกบรรจุภัณฑ์
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === payload.itemId) {
          return { ...item, currentStock: Math.max(0, item.currentStock - payload.productQtyToDeduct) };
        }
        const pkgMatch = payload.deductPackagingList?.find((p) => p.packagingItemId === item.id);
        if (pkgMatch) {
          return { ...item, currentStock: Math.max(0, item.currentStock - pkgMatch.quantityUsed) };
        }
        return item;
      })
    );

    // สร้างรายละเอียด Deducted Packaging
    const deductedPackagingDetails = payload.deductPackagingList?.map((p) => {
      const it = items.find((i) => i.id === p.packagingItemId);
      return {
        packagingItemId: p.packagingItemId,
        packagingItemName: it?.name || 'บรรจุภัณฑ์',
        quantityUsed: p.quantityUsed,
        unit: it?.unit || 'ชิ้น'
      };
    });

    // บันทึก Movement ตัดขายสินค้า
    const salesMovement: StockMovement = {
      id: `mov-sale-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: todayStr,
      type: 'sales_dispatch',
      itemId: targetItem.id,
      itemName: targetItem.name,
      itemCategory: targetItem.category,
      lotNumber: payload.lotNumber || `LOT-${targetItem.code}-${todayStr}`,
      quantity: -payload.productQtyToDeduct,
      unit: targetItem.unit,
      referenceCode: payload.referenceCode,
      customerOrDestination: payload.customerName,
      salesChannel: payload.salesChannel || 'domestic',
      salesRemark: payload.salesRemark,
      orderTrackingNo: payload.orderTrackingNo,
      operatorName: payload.operatorName || currentOperator,
      costPerUnit: payload.unitPrice,
      totalCost: payload.productQtyToDeduct * payload.unitPrice,
      issueDate: todayStr,
      qualityStatus: 'passed',
      deductedPackagingItems: deductedPackagingDetails,
      notes: payload.notes
    };

    // บันทึก Movement ตัดบรรจุภัณฑ์
    const packagingMovements: StockMovement[] = (payload.deductPackagingList || []).map((pkg) => {
      const pItem = items.find((i) => i.id === pkg.packagingItemId);
      return {
        id: `mov-pkg-sale-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        timestamp: new Date().toISOString(),
        date: todayStr,
        type: 'sales_dispatch',
        itemId: pkg.packagingItemId,
        itemName: pItem?.name || 'บรรจุภัณฑ์',
        itemCategory: 'packaging',
        lotNumber: `LOT-PKG-${pItem?.code}`,
        quantity: -pkg.quantityUsed,
        unit: pItem?.unit || 'ชิ้น',
        referenceCode: payload.referenceCode,
        customerOrDestination: payload.customerName,
        salesChannel: payload.salesChannel || 'domestic',
        salesRemark: payload.salesRemark,
        operatorName: payload.operatorName || currentOperator,
        issueDate: todayStr,
        notes: `ตัดบรรจุภัณฑ์สำหรับแพ็ก ${targetItem.name} ส่ง ${payload.customerName}`
      };
    });

    setMovements((prev) => [salesMovement, ...packagingMovements, ...prev]);

    return {
      success: true,
      message: `เบิกตัดขาย ${targetItem.name} จำนวน ${payload.productQtyToDeduct} ${targetItem.unit} (${payload.salesChannel === 'export' ? 'ส่งออกต่างประเทศ' : payload.salesChannel === 'shopee' ? 'Shopee' : 'ในประเทศ'}) และตัดสต็อกบรรจุภัณฑ์เรียบร้อย!`
    };
  };

  // 6. ปรับปรุงสต็อก (Stock Adjust)
  const adjustStockQuantity = (payload: StockAdjustPayload) => {
    const item = items.find((i) => i.id === payload.itemId);
    if (!item) return { success: false, message: 'ไม่พบรายการสินค้า' };

    const diff = payload.newStockQty - item.currentStock;
    setItems((prev) =>
      prev.map((i) => (i.id === payload.itemId ? { ...i, currentStock: payload.newStockQty } : i))
    );

    const mov: StockMovement = {
      id: `mov-adj-${Date.now()}`,
      timestamp: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0],
      type: 'stock_adjust',
      itemId: item.id,
      itemName: item.name,
      itemCategory: item.category,
      lotNumber: `ADJ-${new Date().toISOString().split('T')[0]}`,
      quantity: diff,
      unit: item.unit,
      referenceCode: `CYCLE-COUNT-${Date.now().toString().slice(-4)}`,
      operatorName: payload.operatorName || currentOperator,
      notes: payload.reason
    };

    setMovements((prev) => [mov, ...prev]);
    return { success: true, message: `ปรับยอด ${item.name} เป็น ${payload.newStockQty} ${item.unit} สำเร็จ` };
  };

  const addNewStockItem = (
    newItem: Omit<StockItem, 'id'>, 
    initialStock?: { 
      quantity: number; 
      receivedDate: string; 
      lotNumber: string; 
      moistureActual?: number; 
      notes?: string 
    }
  ) => {
    const id = `item-${Date.now()}`;
    const initQty = initialStock?.quantity || 0;
    const item: StockItem = {
      ...newItem,
      id,
      currentStock: initQty,
      organicCertifications: newItem.organicCertifications || (newItem.organicCertification ? [newItem.organicCertification] : [])
    };
    setItems((prev) => [item, ...prev]);

    if (initialStock && initialStock.quantity > 0) {
      const todayStr = initialStock.receivedDate || new Date().toISOString().split('T')[0];
      const mov: StockMovement = {
        id: `mov-init-${Date.now()}`,
        timestamp: new Date().toISOString(),
        date: todayStr,
        type: 'receive',
        itemId: id,
        itemName: item.name,
        itemCategory: item.category,
        lotNumber: initialStock.lotNumber || `LOT-INIT-${todayStr.replace(/-/g, '')}`,
        quantity: initialStock.quantity,
        unit: item.unit,
        referenceCode: `INIT-STOCK-${Date.now().toString().slice(-4)}`,
        operatorName: currentOperator,
        receivedDate: todayStr,
        moistureActual: initialStock.moistureActual,
        qualityStatus: (initialStock.moistureActual && initialStock.moistureActual > 14) ? 'warning' : 'passed',
        notes: initialStock.notes || `รับเข้าสต็อกเริ่มต้นพร้อมการสร้างรายการสินค้า/วัตถุดิบใหม่`
      };
      setMovements((prev) => [mov, ...prev]);
    }
  };

  const updateStockItem = (updated: StockItem) => {
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const deleteStockItem = (itemId: string) => {
    const itemToDelete = items.find((i) => i.id === itemId);
    if (!itemToDelete) {
      return { success: false, message: 'ไม่พบรายการที่ต้องการลบในระบบ' };
    }

    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== itemId);
      try {
        localStorage.setItem(LOCAL_STORAGE_ITEMS_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    return {
      success: true,
      message: `ลบรายการ "${itemToDelete.name}" (${itemToDelete.code}) ออกจากระบบเรียบร้อยแล้ว`
    };
  };

  const addNewRecipe = (newRecipe: Omit<ProductionRecipe, 'id'>) => {
    const recipe: ProductionRecipe = {
      ...newRecipe,
      id: `rec-${Date.now()}`
    };
    setRecipes((prev) => [...prev, recipe]);
  };

  const resetToDefaultData = () => {
    const cleanItems = INITIAL_STOCK_ITEMS.map((i) => ({ ...i, currentStock: 0 }));
    setItems(cleanItems);
    setMovements([]);
    setRecipes(INITIAL_RECIPES);
    setMillingRecords([]);
    setRiceMillingRecords([]);
    setColorSortingRecords([]);
    localStorage.removeItem(LOCAL_STORAGE_ITEMS_KEY);
    localStorage.removeItem(LOCAL_STORAGE_MOVEMENTS_KEY);
    localStorage.removeItem(LOCAL_STORAGE_RECIPES_KEY);
    localStorage.removeItem(LOCAL_STORAGE_MILLING_KEY);
    localStorage.removeItem(LOCAL_STORAGE_RICE_MILLING_KEY);
    localStorage.removeItem(LOCAL_STORAGE_COLOR_SORTING_KEY);
  };

  const clearAllStockToZero = () => {
    setItems((prev) => prev.map((item) => ({ ...item, currentStock: 0 })));
    setMovements([]);
    setMillingRecords([]);
    setRiceMillingRecords([]);
    setColorSortingRecords([]);
    localStorage.setItem(LOCAL_STORAGE_ITEMS_KEY, JSON.stringify(items.map((i) => ({ ...i, currentStock: 0 }))));
    localStorage.setItem(LOCAL_STORAGE_MOVEMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_MILLING_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_RICE_MILLING_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_COLOR_SORTING_KEY, JSON.stringify([]));
  };

  const clearAllDataToBlank = () => {
    setItems([]);
    setMovements([]);
    setRecipes([]);
    setMillingRecords([]);
    setRiceMillingRecords([]);
    setColorSortingRecords([]);
    localStorage.setItem(LOCAL_STORAGE_ITEMS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_MOVEMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_RECIPES_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_MILLING_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_RICE_MILLING_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_COLOR_SORTING_KEY, JSON.stringify([]));
  };

  return (
    <StockContext.Provider
      value={{
        items,
        movements,
        recipes,
        millingRecords,
        riceMillingRecords,
        colorSortingRecords,
        lowStockAlerts,
        currentOperator,
        setCurrentOperator,
        savedOperators,
        addSavedOperator,
        removeSavedOperator,
        receiveGoods,
        executeRiceMilling,
        executeColorSorting,
        executeMilling,
        executeProduction,
        executeDispatchSales,
        adjustStockQuantity,
        addNewStockItem,
        updateStockItem,
        deleteStockItem,
        addNewRecipe,
        resetToDefaultData,
        clearAllStockToZero,
        clearAllDataToBlank,
        getItemById
      }}
    >
      {children}
    </StockContext.Provider>
  );
};

export const useStock = () => {
  const context = useContext(StockContext);
  if (!context) {
    throw new Error('useStock must be used within a StockProvider');
  }
  return context;
};
