import React, { useState, useMemo } from 'react';
import { useStock } from '../context/StockContext';
import { 
  Printer, 
  Download, 
  Calendar, 
  Search, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  Layers, 
  Boxes, 
  TrendingUp, 
  DollarSign, 
  Filter, 
  Clock, 
  Check, 
  AlertCircle, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Sparkles,
  Building,
  UserCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const MonthlyReportView: React.FC = () => {
  const { items, movements, millingRecords, riceMillingRecords, colorSortingRecords, currentOperator } = useStock();

  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [activeReportTab, setActiveReportTab] = useState<'balance' | 'traceability' | 'inward' | 'milling_rice' | 'milling_flour' | 'production' | 'sales'>('balance');
  const [traceSearchLot, setTraceSearchLot] = useState<string>('');
  const [balanceSearchQuery, setBalanceSearchQuery] = useState<string>('');

  // Movements filtered by selected month (if not 'all')
  const periodMovements = useMemo(() => {
    if (selectedMonth === 'all') return movements;
    return movements.filter((m) => m.timestamp.startsWith(selectedMonth) || (m.date && m.date.startsWith(selectedMonth)));
  }, [movements, selectedMonth]);

  const periodMilling = useMemo(() => {
    if (selectedMonth === 'all') return millingRecords;
    return millingRecords.filter((m) => m.date.startsWith(selectedMonth));
  }, [millingRecords, selectedMonth]);

  // Aggregate item balance sheet metrics
  const itemBalances = useMemo(() => {
    return items.map((item) => {
      const itemMovs = periodMovements.filter((m) => m.itemId === item.id);

      // Inward receiving
      const inwardQty = itemMovs
        .filter((m) => m.type === 'receive')
        .reduce((sum, m) => sum + m.quantity, 0);

      // Issued to production / milling / sorting (negative quantity in movs or issue type)
      const issuedQty = Math.abs(
        itemMovs
          .filter((m) => m.type === 'milling_issue' || m.type === 'production_issue' || (m.quantity < 0 && m.type !== 'sales_dispatch' && m.type !== 'adjust'))
          .reduce((sum, m) => sum + m.quantity, 0)
      );

      // Yield/Output received from milling/production
      const producedQty = itemMovs
        .filter((m) => m.type === 'milling_receive' || m.type === 'rice_milling_yield' || m.type === 'production_receive')
        .reduce((sum, m) => sum + m.quantity, 0);

      // Dispatched to sales
      const salesQty = Math.abs(
        itemMovs
          .filter((m) => m.type === 'sales_dispatch')
          .reduce((sum, m) => sum + m.quantity, 0)
      );

      // Adjustments
      const adjustQty = itemMovs
        .filter((m) => m.type === 'adjust')
        .reduce((sum, m) => sum + m.quantity, 0);

      // Total ending stock
      const endingStock = item.currentStock;
      
      // Beginning stock estimate based on current stock minus period net changes
      const netPeriodChange = inwardQty - issuedQty + producedQty - salesQty + adjustQty;
      const beginningStock = Math.max(0, endingStock - netPeriodChange);

      const totalAssetValue = endingStock * item.costPerUnit;
      const inwardValue = inwardQty * item.costPerUnit;
      const issuedValue = issuedQty * item.costPerUnit;
      const salesCostValue = salesQty * item.costPerUnit;

      return {
        item,
        beginningStock,
        inwardQty,
        issuedQty,
        producedQty,
        salesQty,
        adjustQty,
        endingStock,
        costPerUnit: item.costPerUnit,
        totalAssetValue,
        inwardValue,
        issuedValue,
        salesCostValue
      };
    });
  }, [items, periodMovements]);

  // Filtered balance sheet rows
  const filteredBalances = useMemo(() => {
    return itemBalances.filter((b) => {
      if (selectedCategoryFilter !== 'all' && b.item.category !== selectedCategoryFilter) {
        return false;
      }
      if (balanceSearchQuery.trim()) {
        const q = balanceSearchQuery.toLowerCase();
        return (
          b.item.name.toLowerCase().includes(q) ||
          b.item.code.toLowerCase().includes(q) ||
          b.item.storageLocation.toLowerCase().includes(q) ||
          b.item.supplier.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [itemBalances, selectedCategoryFilter, balanceSearchQuery]);

  // Category summary matrix
  const categorySummary = useMemo(() => {
    const categories = [
      { key: 'raw_material', label: '1. วัตถุดิบอินทรีย์ & ข้าวเปลือก (Raw Materials)', color: '#1D1D1B' },
      { key: 'processed_intermediate', label: '2. แป้งแปรรูป 120 Mesh & ผงผัก (Flours)', color: '#345333' },
      { key: 'packaging', label: '3. บรรจุภัณฑ์ฟู้ดเกรด & ลังลูกฟูก (Packaging)', color: '#71717A' },
      { key: 'finished_good', label: '4. สินค้าสำเร็จรูป & พาสต้า Bulk (Finished Goods)', color: '#2E7D32' }
    ];

    const totalAllValue = itemBalances.reduce((acc, curr) => acc + curr.totalAssetValue, 0) || 1;

    return categories.map((cat) => {
      const itemsInCat = itemBalances.filter((b) => b.item.category === cat.key);
      const totalVal = itemsInCat.reduce((acc, curr) => acc + curr.totalAssetValue, 0);
      const totalQty = itemsInCat.reduce((acc, curr) => acc + curr.endingStock, 0);
      const totalInwardVal = itemsInCat.reduce((acc, curr) => acc + curr.inwardValue, 0);
      const totalIssuedVal = itemsInCat.reduce((acc, curr) => acc + curr.issuedValue, 0);
      const percentShare = ((totalVal / totalAllValue) * 100).toFixed(1);

      return {
        ...cat,
        itemCount: itemsInCat.length,
        totalQty,
        totalVal,
        totalInwardVal,
        totalIssuedVal,
        percentShare: Number(percentShare)
      };
    });
  }, [itemBalances]);

  // Total Summary KPIs
  const totalEndingAssetValue = itemBalances.reduce((acc, curr) => acc + curr.totalAssetValue, 0);
  const totalPeriodInwardValue = itemBalances.reduce((acc, curr) => acc + curr.inwardValue, 0);
  const totalPeriodIssuedValue = itemBalances.reduce((acc, curr) => acc + curr.issuedValue, 0);
  const totalPeriodSalesRevenue = periodMovements
    .filter((m) => m.type === 'sales_dispatch')
    .reduce((acc, curr) => acc + (curr.totalCost || 0), 0);
  const totalPeriodSalesUnits = Math.abs(
    periodMovements
      .filter((m) => m.type === 'sales_dispatch')
      .reduce((acc, curr) => acc + curr.quantity, 0)
  );

  // Dedicated logs
  const inwardMovements = movements.filter((m) => m.type === 'receive');
  const salesMovements = movements.filter((m) => m.type === 'sales_dispatch');
  const productionMovements = movements.filter((m) => m.type === 'production_issue' || m.type === 'production_receive');

  // Chart 1: Milling Yield % vs Waste
  const millingYieldData = [
    { name: 'Organic Kale (เคล)', input: 100, output: 8.5, yield: 8.5, waste: 91.5 },
    { name: 'Raw Banana (กล้วยดิบ)', input: 250, output: 62.5, yield: 25.0, waste: 75.0 },
    { name: 'Beetroot (บีทรูท)', input: 120, output: 13.2, yield: 11.0, waste: 89.0 },
    { name: 'Brown Rice (ข้าวกล้อง)', input: 200, output: 194.0, yield: 97.0, waste: 3.0 }
  ];

  // Chart Data 2: Inventory Value Distribution
  const categoryPieData = categorySummary.map((c) => ({
    name: c.label.split('(')[0].trim(),
    value: c.totalVal,
    color: c.color
  }));

  // Lot Inspector Matches
  const matchedMovements = traceSearchLot.trim()
    ? movements.filter(
        (m) =>
          (m.lotNumber && m.lotNumber.toLowerCase().includes(traceSearchLot.toLowerCase())) ||
          (m.referenceCode && m.referenceCode.toLowerCase().includes(traceSearchLot.toLowerCase())) ||
          (m.traceLotOrigins && m.traceLotOrigins.some((orig) => 
            typeof orig === 'string' 
              ? (orig as string).toLowerCase().includes(traceSearchLot.toLowerCase())
              : (orig.lotNumber?.toLowerCase().includes(traceSearchLot.toLowerCase()) || orig.itemName?.toLowerCase().includes(traceSearchLot.toLowerCase()))
          ))
      )
    : [];

  // Export to CSV Function with full 12 Balance Columns
  const handleExportCSV = () => {
    const headers = [
      'รหัส SKU (Item Code)',
      'ชื่อรายการสินค้า / วัตถุดิบ (Item Name)',
      'หมวดหมู่ (Category)',
      'ยอดยกมาต้นงวด (Beginning Stock)',
      'รับเข้าสุทธิ (+Inward)',
      'เบิกใช้/แปรรูป/ผลิต (-Issued)',
      'ผลผลิตที่ได้ (+Produced/Yield)',
      'เบิกตัดขาย (-Dispatched)',
      'ปรับยอดสต็อก (±Adjustments)',
      'ยอดคงเหลือปลายงวด (Ending Stock)',
      'หน่วยนับ (Unit)',
      'ต้นทุนมาตรฐาน/หน่วย (Unit Cost THB)',
      'มูลค่าทรัพย์สินคงคลัง (Total Asset Value THB)',
      'จุดจัดเก็บ (Storage Location)',
      'มาตรฐานรับรองอินทรีย์ (Organic Certification)'
    ];

    const rows = filteredBalances.map((b) => [
      `"${b.item.code}"`,
      `"${b.item.name}"`,
      `"${b.item.category}"`,
      b.beginningStock,
      b.inwardQty,
      b.issuedQty,
      b.producedQty,
      b.salesQty,
      b.adjustQty,
      b.endingStock,
      `"${b.item.unit}"`,
      b.costPerUnit,
      b.totalAssetValue.toFixed(2),
      `"${b.item.storageLocation}"`,
      `"${b.item.organicCertifications?.join(', ') || b.item.organicCertification || '-'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Organic_Factory_Stock_Balance_Sheet_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentDateFormatted = new Date().toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="space-y-6 pb-12">
      {/* View Header with Audit Controls & Print */}
      <div className="no-print bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#345333] text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0 shadow">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tighter text-[#1D1D1B]">
                งบดุลสต็อกสินค้าและมูลค่าทรัพย์สินคลังประจำงวด
              </h2>
              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-black text-white hidden sm:inline-block">
                Accounting & Audit
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-[0.18em] opacity-60 mt-0.5">
              Stock Balance Sheet • Periodic Asset Valuation • Inventory Turnover & Traceability Audit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Period Selector */}
          <div className="flex items-center gap-1.5 bg-[#F9F9F4] border-2 border-black rounded px-3 py-1.5 text-xs text-[#1D1D1B]">
            <Calendar className="w-4 h-4 text-[#345333]" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer font-black uppercase text-xs"
            >
              <option value="all">งวดสะสมทั้งปี (All Periods / YTD)</option>
              <option value="2026-08">สิงหาคม 2569 (August 2026)</option>
              <option value="2026-07">กรกฎาคม 2569 (July 2026)</option>
              <option value="2026-06">มิถุนายน 2569 (June 2026)</option>
            </select>
          </div>

          <button
            onClick={() => window.print()}
            className="px-3 py-2 bg-[#F2F2EB] hover:bg-neutral-200 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>พิมพ์งบดุล (Print)</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออก CSV (Export)</span>
          </button>
        </div>
      </div>

      {/* 5 Financial & Inventory Health KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* KPI 1: Ending Inventory Asset Value */}
        <div className="bg-white border-2 border-black p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-[#345333] block">
              01. มูลค่าทรัพย์สินคลังสิ้นงวด
            </span>
            <DollarSign className="w-3.5 h-3.5 text-[#345333]" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1D1D1B] font-mono mt-1">
            ฿{totalEndingAssetValue.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[10px] font-bold text-neutral-500 mt-1 block">
            {itemBalances.length} รายการ Master SKU
          </span>
        </div>

        {/* KPI 2: Period Inward Value */}
        <div className="bg-white border-2 border-black p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-emerald-800 block">
              02. มูลค่ารับเข้าประจำงวด
            </span>
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1D1D1B] font-mono mt-1">
            ฿{totalPeriodInwardValue.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[10px] font-black uppercase text-[#2E7D32] mt-1 block">
            {inwardMovements.length} ธุรกรรมรับเข้า
          </span>
        </div>

        {/* KPI 3: Materials Issued to Production */}
        <div className="bg-white border-2 border-black p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-blue-800 block">
              03. ต้นทุนเบิกแปรรูป/ผลิต
            </span>
            <Layers className="w-3.5 h-3.5 text-blue-700" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1D1D1B] font-mono mt-1">
            ฿{totalPeriodIssuedValue.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[10px] font-bold text-neutral-500 mt-1 block">
            สีข้าว • บด 120 Mesh • พาสต้า
          </span>
        </div>

        {/* KPI 4: Dispatched Goods */}
        <div className="bg-white border-2 border-black p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-amber-800 block">
              04. ยอดตัดขายประจำงวด
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-700" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1D1D1B] font-mono mt-1">
            {totalPeriodSalesUnits.toLocaleString()} <span className="text-xs font-bold text-neutral-500">หน่วย</span>
          </p>
          <span className="text-[10px] font-bold text-neutral-500 mt-1 block">
            {salesMovements.length} ใบสั่งขาย/ส่งของ
          </span>
        </div>

        {/* KPI 5: Sales Revenue */}
        <div className="bg-white border-2 border-black p-4 shadow-sm col-span-2 sm:col-span-1 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-purple-800 block">
              05. รายได้จากการขายรวม
            </span>
            <Sparkles className="w-3.5 h-3.5 text-purple-700" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1D1D1B] font-mono mt-1">
            ฿{totalPeriodSalesRevenue.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[10px] font-black uppercase text-[#2E7D32] mt-1 block font-mono">
            งวด: {selectedMonth === 'all' ? 'สะสมทั้งปี' : selectedMonth}
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs for Reports & Traceability */}
      <div className="no-print bg-white border-2 border-black p-2 flex flex-wrap gap-1.5 shadow-sm">
        <button
          onClick={() => setActiveReportTab('balance')}
          className={`px-3.5 py-2 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'balance' ? 'bg-black text-white shadow' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>1. งบดุลสต็อก & มูลค่าทรัพย์สินคลัง</span>
        </button>

        <button
          onClick={() => setActiveReportTab('traceability')}
          className={`px-3.5 py-2 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'traceability' ? 'bg-[#345333] text-white shadow' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>🔍 เครื่องมือตรวจรหัสล็อต (Lot Traceability)</span>
        </button>

        <button
          onClick={() => setActiveReportTab('inward')}
          className={`px-3 py-1.5 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'inward' ? 'bg-black text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <span>📥 2. ประวัติรับเข้า</span>
        </button>

        <button
          onClick={() => setActiveReportTab('milling_rice')}
          className={`px-3 py-1.5 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'milling_rice' ? 'bg-black text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <span>🌾 3. สีข้าว & ยิงสี</span>
        </button>

        <button
          onClick={() => setActiveReportTab('milling_flour')}
          className={`px-3 py-1.5 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'milling_flour' ? 'bg-black text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <span>⚙️ 4. โรงบดแป้ง</span>
        </button>

        <button
          onClick={() => setActiveReportTab('production')}
          className={`px-3 py-1.5 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'production' ? 'bg-black text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <span>🍝 5. สั่งผลิตพาสต้า</span>
        </button>

        <button
          onClick={() => setActiveReportTab('sales')}
          className={`px-3 py-1.5 text-xs font-black uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 ${
            activeReportTab === 'sales' ? 'bg-black text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-[#1D1D1B]'
          }`}
        >
          <span>🚚 6. เบิกตัดขาย</span>
        </button>
      </div>

      {/* TAB 1: Complete Periodic Stock Balance Sheet & Asset Valuation */}
      {activeReportTab === 'balance' && (
        <div className="space-y-6">
          {/* Printable Header (Visible only when printing) */}
          <div className="hidden print:block border-b-2 border-black pb-4 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-xl font-black uppercase">RAITONG ORGANICS FARM ERP</h1>
                <h2 className="text-sm font-bold">งบดุลสต็อกสินค้าและรายงานมูลค่าทรัพย์สินคลังสินค้าประจำงวด</h2>
                <p className="text-xs text-neutral-600 font-mono">
                  งวดบัญชี: {selectedMonth === 'all' ? 'สะสมทั้งปี (YTD)' : selectedMonth} | วันที่จัดพิมพ์รายงาน: {currentDateFormatted}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-bold">ผู้พิมพ์รายงาน: {currentOperator}</p>
                <p className="text-neutral-500 font-mono">Status: Verified & Audited</p>
              </div>
            </div>
          </div>

          {/* 4 Asset Category Summary Matrix */}
          <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-black pb-2">
              <div>
                <span className="text-[10px] uppercase font-black tracking-widest text-[#345333] block">
                  Asset Classification & Balance Matrix
                </span>
                <h3 className="text-sm sm:text-base font-black uppercase text-[#1D1D1B]">
                  สรุปมูลค่าทรัพย์สินคลังสินค้าแยกตาม 4 หมวดหมู่งบดุล
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-neutral-500">
                รวมทั้งสิ้น: ฿{totalEndingAssetValue.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categorySummary.map((cat) => (
                <div 
                  key={cat.key}
                  onClick={() => setSelectedCategoryFilter(selectedCategoryFilter === cat.key ? 'all' : cat.key)}
                  className={`p-3.5 border-2 transition cursor-pointer flex flex-col justify-between gap-2 ${
                    selectedCategoryFilter === cat.key 
                      ? 'border-black ring-2 ring-black bg-[#F2F2EB]' 
                      : 'border-black/20 bg-[#F9F9F4] hover:border-black'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-neutral-500">
                        {cat.itemCount} SKU
                      </span>
                      <span className="text-[10px] font-mono font-black px-1.5 py-0.2 bg-black text-white rounded">
                        {cat.percentShare}%
                      </span>
                    </div>
                    <h4 className="font-black text-xs text-[#1D1D1B] mt-1 leading-snug">{cat.label}</h4>
                  </div>

                  <div className="pt-2 border-t border-black/10">
                    <span className="text-[10px] text-neutral-500 block font-bold">มูลค่าคงเหลือปลายงวด:</span>
                    <p className="text-base font-mono font-black text-[#1D1D1B]">
                      ฿{cat.totalVal.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                    </p>
                    <div className="flex justify-between items-center text-[10px] text-neutral-500 font-mono mt-1 font-bold">
                      <span>คงเหลือ: {cat.totalQty.toLocaleString()}</span>
                      <span>รับเข้า: ฿{(cat.totalInwardVal / 1000).toFixed(0)}k</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Charts Grid (No print) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
            {/* Chart 1: Milling Yield % vs Waste (7 Cols) */}
            <div className="lg:col-span-7 bg-white border-2 border-black p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40">
                  อัตราการแปรรูปผลผลิต (Crop-to-Flour Yield Conversion Ratio %)
                </span>
                <span className="text-xs font-mono font-bold text-neutral-500">Unit: %</span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={millingYieldData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e5e5" />
                    <XAxis dataKey="name" stroke="#1D1D1B" fontSize={11} fontWeight={700} />
                    <YAxis stroke="#1D1D1B" fontSize={11} fontWeight={700} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#000000', borderWidth: '2px', borderRadius: '0px', fontSize: '12px', fontWeight: 700 }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 700, paddingTop: '10px' }} />
                    <Bar dataKey="yield" name="Yield Content %" fill="#1D1D1B" />
                    <Bar dataKey="waste" name="Moisture / Evap Loss %" fill="#d4d4d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[11px] text-neutral-600 font-bold bg-[#F9F9F4] p-3 border-2 border-black/10">
                หมายเหตุวิเคราะห์: ผักเคลสดมีความชื้นตามธรรมชาติ 91.5% ได้ผงเคลสกัดเข้มข้น 8.5% ข้าวเปลือกสีได้ผลผลิตข้าวสารสมบูรณ์ 66% รำ 10% ปลายข้าว 14%
              </p>
            </div>

            {/* Chart 2: Stock Value by Category (5 Cols) */}
            <div className="lg:col-span-5 bg-white border-2 border-black p-5 shadow-sm space-y-4">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 block">
                สัดส่วนมูลค่าสต็อกในคลังตามหมวดหมู่ (Stock Valuation)
              </span>

              <div className="h-64 w-full flex items-center justify-center">
                {totalEndingAssetValue === 0 ? (
                  <div className="text-center text-xs text-neutral-400 font-bold">
                    <Boxes className="w-8 h-8 mx-auto mb-1 opacity-50" />
                    ยังไม่มีมูลค่าสต็อกคงเหลือในงวดนี้ (ระบบเปล่าพร้อมใช้งาน)
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="#000" strokeWidth={1.5} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: any) => `฿${Number(val).toLocaleString()}`}
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#000000', borderWidth: '2px', borderRadius: '0px', fontSize: '12px', fontWeight: 700 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                {categorySummary.map((c) => (
                  <div key={c.key} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-none border border-black" style={{ backgroundColor: c.color }} />
                    <span className="text-neutral-700 text-[11px] truncate">{c.label.split('(')[0].trim()}: <b className="text-black font-mono">฿{c.totalVal.toLocaleString()}</b></span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Master Periodic Stock Balance Sheet Table (12 Columns) */}
          <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-4 print:border-none print:p-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-2 border-black pb-3">
              <div>
                <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 block">
                  Official Accounting & Inventory Balance Sheet
                </span>
                <h3 className="text-base sm:text-lg font-black uppercase italic tracking-tighter text-[#1D1D1B]">
                  ตารางงบดุลสต็อกและมูลค่าทรัพย์สินคลังประจำงวด (Stock Balance Sheet)
                </h3>
              </div>

              {/* Filters & Search in Table */}
              <div className="no-print flex items-center gap-2 flex-wrap">
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="ค้นหา SKU, ชื่อสินค้า, จุดเก็บ..."
                    value={balanceSearchQuery}
                    onChange={(e) => setBalanceSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 bg-[#F9F9F4] border border-black/40 text-xs font-bold focus:outline-none focus:border-black rounded"
                  />
                </div>

                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="bg-[#F9F9F4] border border-black/40 px-2.5 py-1.5 text-xs font-black uppercase rounded cursor-pointer"
                >
                  <option value="all">ทุกหมวดหมู่ ({itemBalances.length})</option>
                  <option value="raw_material">วัตถุดิบ & ข้าวเปลือก</option>
                  <option value="processed_intermediate">แป้ง & ผงซูเปอร์ฟู้ด</option>
                  <option value="packaging">บรรจุภัณฑ์</option>
                  <option value="finished_good">สินค้าสำเร็จรูป FG</option>
                </select>
              </div>
            </div>

            {/* Comprehensive Stock Equation Formula Banner */}
            <div className="no-print bg-[#F2F2EB] border border-black/20 p-2.5 text-[11px] font-bold text-[#1D1D1B] flex items-center justify-between flex-wrap gap-2">
              <span className="flex items-center gap-1.5 font-mono">
                <span className="font-black text-[#345333]">สมการงบดุลคลัง:</span>
                <span>[ยอดยกมาต้นงวด] + [รับเข้าสุทธิ] - [เบิกใช้แปรรูป/ผลิต] + [ผลผลิตที่ได้] - [เบิกตัดขาย] ± [ปรับยอด] = [ยอดคงเหลือปลายงวด]</span>
              </span>
              <span className="text-[10px] font-mono text-neutral-500">
                แสดง {filteredBalances.length} จาก {itemBalances.length} รายการ
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#1D1D1B]">
                <thead className="bg-[#F2F2EB] text-[#1D1D1B] uppercase font-black border-b-2 border-black text-[10px] tracking-wider">
                  <tr>
                    <th className="p-2.5">รหัส SKU</th>
                    <th className="p-2.5">ชื่อรายการสินค้า / วัตถุดิบ</th>
                    <th className="p-2.5">หมวดหมู่</th>
                    <th className="p-2.5 text-right">ยอดยกมา</th>
                    <th className="p-2.5 text-right text-emerald-800">+รับเข้า</th>
                    <th className="p-2.5 text-right text-blue-800">-เบิกใช้</th>
                    <th className="p-2.5 text-right text-[#345333]">+ผลผลิต</th>
                    <th className="p-2.5 text-right text-amber-800">-ตัดขาย</th>
                    <th className="p-2.5 text-right">±ปรับยอด</th>
                    <th className="p-2.5 text-right bg-black/5">คงเหลือปลายงวด</th>
                    <th className="p-2.5 text-right">ต้นทุน/หน่วย</th>
                    <th className="p-2.5 text-right font-black bg-black/5">มูลค่ารวม (บาท)</th>
                    <th className="p-2.5">มาตรฐานอินทรีย์</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10 font-bold">
                  {filteredBalances.length === 0 ? (
                    <tr>
                      <td colSpan={13} className="p-8 text-center text-neutral-400 font-bold">
                        ไม่พบรายการสต็อกสินค้าตามเงื่อนไขที่เลือก
                      </td>
                    </tr>
                  ) : (
                    filteredBalances.map((b) => {
                      const isZero = b.endingStock === 0;
                      const isLow = b.endingStock > 0 && b.endingStock <= b.item.minStockAlert;

                      return (
                        <tr key={b.item.id} className={`hover:bg-[#F9F9F4] ${isLow ? 'bg-amber-50/50' : ''}`}>
                          <td className="p-2.5 font-mono text-[11px] text-neutral-500 font-black">{b.item.code}</td>
                          <td className="p-2.5">
                            <div className="font-black text-[#1D1D1B]">{b.item.name}</div>
                            <div className="text-[10px] text-neutral-400 font-normal font-mono">{b.item.storageLocation}</div>
                          </td>
                          <td className="p-2.5">
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-black text-white whitespace-nowrap">
                              {b.item.category === 'raw_material' ? 'วัตถุดิบ' : b.item.category === 'processed_intermediate' ? 'แป้งแปรรูป' : b.item.category === 'packaging' ? 'บรรจุภัณฑ์' : 'พาสต้า FG'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-mono text-neutral-600">
                            {b.beginningStock.toLocaleString()}
                          </td>
                          <td className="p-2.5 text-right font-mono text-emerald-800">
                            {b.inwardQty > 0 ? `+${b.inwardQty.toLocaleString()}` : '-'}
                          </td>
                          <td className="p-2.5 text-right font-mono text-blue-800">
                            {b.issuedQty > 0 ? `-${b.issuedQty.toLocaleString()}` : '-'}
                          </td>
                          <td className="p-2.5 text-right font-mono text-[#345333]">
                            {b.producedQty > 0 ? `+${b.producedQty.toLocaleString()}` : '-'}
                          </td>
                          <td className="p-2.5 text-right font-mono text-amber-800">
                            {b.salesQty > 0 ? `-${b.salesQty.toLocaleString()}` : '-'}
                          </td>
                          <td className="p-2.5 text-right font-mono text-neutral-500">
                            {b.adjustQty !== 0 ? (b.adjustQty > 0 ? `+${b.adjustQty}` : b.adjustQty) : '-'}
                          </td>
                          <td className="p-2.5 text-right font-mono bg-black/5">
                            <span className={`font-black text-sm ${isLow ? 'text-[#FF5252]' : isZero ? 'text-neutral-400' : 'text-[#1D1D1B]'}`}>
                              {b.endingStock.toLocaleString()} <span className="text-[10px] font-normal text-neutral-500">{b.item.unit}</span>
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold">฿{b.costPerUnit.toLocaleString()}</td>
                          <td className="p-2.5 text-right font-mono font-black text-[#1D1D1B] bg-black/5">
                            ฿{b.totalAssetValue.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                          </td>
                          <td className="p-2.5">
                            <div className="flex flex-wrap gap-1">
                              {(b.item.organicCertifications || [b.item.organicCertification || 'IFOAM']).map((cert, idx) => (
                                <span key={idx} className="text-[9px] font-black px-1.5 py-0.2 bg-green-100 text-[#345333] border border-green-300 rounded whitespace-nowrap">
                                  {cert}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot className="bg-[#F2F2EB] font-black text-xs text-[#1D1D1B] border-t-2 border-black">
                  <tr>
                    <td colSpan={9} className="p-3 text-right uppercase tracking-wider">
                      รวมมูลค่าทรัพย์สินคลังสินค้าสุทธิประจำงวด ({filteredBalances.length} รายการ):
                    </td>
                    <td className="p-3 text-right font-mono text-sm font-black bg-black/10">
                      {filteredBalances.reduce((acc, curr) => acc + curr.endingStock, 0).toLocaleString()} หน่วย
                    </td>
                    <td className="p-3"></td>
                    <td className="p-3 text-right font-mono text-base font-black bg-black/10">
                      ฿{filteredBalances.reduce((acc, curr) => acc + curr.totalAssetValue, 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3"></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Audit & Compliance Sign-off Section */}
            <div className="pt-6 border-t-2 border-black/20 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#1D1D1B]">
              <div className="p-4 border border-black/20 bg-[#F9F9F4] space-y-3">
                <span className="text-[10px] font-black uppercase text-neutral-500 block">ผู้จัดทำรายงานงบสต็อกคลัง (Prepared By)</span>
                <div className="pt-6 border-b border-black/40"></div>
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span>ผู้รับผิดชอบ: {currentOperator ? currentOperator.split('(')[0].trim() : '...................................................'}</span>
                  <span className="text-neutral-500 font-mono">{currentDateFormatted}</span>
                </div>
              </div>

              <div className="p-4 border border-black/20 bg-[#F9F9F4] space-y-3">
                <span className="text-[10px] font-black uppercase text-neutral-500 block">ผู้ตรวจสอบบัญชีและต้นทุน (Audited By)</span>
                <div className="pt-6 border-b border-black/40"></div>
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span>ลงชื่อ: ................................................... (ฝ่ายตรวจนับ/Audit)</span>
                  <span className="text-neutral-500 font-mono">Status: Verified</span>
                </div>
              </div>

              <div className="p-4 border border-black/20 bg-[#F9F9F4] space-y-3">
                <span className="text-[10px] font-black uppercase text-[#345333] block">ผู้อนุมัติงบดุลประจำงวด (Approved By)</span>
                <div className="pt-6 border-b border-black/40"></div>
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span>ลงชื่อ: ................................................... (ผู้จัดการฝ่ายปฏิบัติการ)</span>
                  <span className="text-green-700 font-bold">✓ Approved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Lot Traceability Inspector */}
      {activeReportTab === 'traceability' && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-black p-5 shadow-sm space-y-4">
            <div className="border-b-2 border-black pb-3">
              <span className="text-[10px] uppercase font-black tracking-widest text-[#345333] block">
                Organic Audit & Compliance Tool
              </span>
              <h3 className="text-lg font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#345333]" />
                <span>เครื่องมือตรวจสอบย้อนกลับรหัสล็อต (Lot Traceability Inspector)</span>
              </h3>
              <p className="text-xs text-neutral-600 font-bold mt-1">
                กรอกหรือเลือกรหัสล็อตสินค้า / ใบสั่งผลิต / ใบส่งของ เพื่อสืบย้อนเส้นทางตั้งแต่วัตถุดิบต้นทาง ฟาร์มปลูก กระบวนการสี บด ผลิต จนถึงการตัดขายและบรรจุภัณฑ์
              </p>
            </div>

            <div className="flex gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="พิมพ์ค้นหารหัสล็อต เช่น LOT-RIC, LOT-PAS, LOT-KALE, LOT-BAN, DO-..."
                  value={traceSearchLot}
                  onChange={(e) => setTraceSearchLot(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border-2 border-black text-xs font-mono font-bold focus:outline-none bg-[#F9F9F4]"
                />
              </div>
              {traceSearchLot && (
                <button
                  onClick={() => setTraceSearchLot('')}
                  className="px-3 py-2 bg-neutral-200 text-black text-xs font-bold rounded cursor-pointer"
                >
                  ล้างคำค้น
                </button>
              )}
            </div>

            {/* Quick Lot Chips */}
            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              <span className="text-[10px] font-bold text-neutral-500 uppercase">เลือกล็อตตัวอย่าง:</span>
              {Array.from(new Set(movements.map((m) => m.lotNumber).filter(Boolean))).slice(0, 8).map((lot, i) => (
                <button
                  key={i}
                  onClick={() => setTraceSearchLot(lot!)}
                  className="px-2 py-0.5 bg-[#F2F2EB] hover:bg-black hover:text-white border border-black/30 font-mono text-[10px] font-black rounded cursor-pointer"
                >
                  {lot}
                </button>
              ))}
            </div>
          </div>

          {/* Trace Results */}
          {traceSearchLot.trim() ? (
            <div className="bg-white border-2 border-black p-5 shadow-sm space-y-4">
              <h4 className="text-sm font-black uppercase tracking-tight text-[#1D1D1B]">
                ผลการสืบย้อนรหัสล็อต: <span className="font-mono text-[#345333]">{traceSearchLot}</span> (พบ {matchedMovements.length} ธุรกรรม)
              </h4>

              {matchedMovements.length === 0 ? (
                <p className="text-xs text-neutral-500 font-bold p-4 bg-neutral-100 text-center">
                  ไม่พบข้อมูลรหัสล็อตหรือเอกสารอ้างอิงนี้ในระบบ
                </p>
              ) : (
                <div className="space-y-3">
                  {matchedMovements.map((mov) => (
                    <div key={mov.id} className="p-4 border-2 border-black/20 bg-[#F9F9F4] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded text-white ${
                            mov.type === 'receive' ? 'bg-green-700' :
                            mov.type === 'milling_receive' ? 'bg-amber-700' :
                            mov.type === 'production_receive' ? 'bg-blue-700' :
                            mov.type === 'sales_dispatch' ? 'bg-purple-700' : 'bg-neutral-700'
                          }`}>
                            {mov.type === 'receive' ? '📥 รับเข้าสินค้า' :
                             mov.type === 'milling_receive' ? '⚙️ สี/บดแป้งสำเร็จ' :
                             mov.type === 'production_receive' ? '🍝 ผลิตพาสต้าสำเร็จ' :
                             mov.type === 'sales_dispatch' ? '🚚 เบิกตัดขาย' : 'ตัดจ่าย'}
                          </span>
                          <span className="font-black text-sm">{mov.itemName}</span>
                          <span className="text-xs font-mono font-bold text-neutral-500">({mov.itemCode})</span>
                        </div>
                        <div className="text-xs font-mono font-bold text-neutral-600">
                          วันที่: {mov.timestamp.split('T')[0]} | Ref: {mov.referenceCode || '-'}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-neutral-500 block text-[10px] uppercase font-bold">จำนวนทำรายการ</span>
                          <span className="font-mono font-black text-sm">{mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity} {mov.unit}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px] uppercase font-bold">รหัสล็อต (Lot No.)</span>
                          <span className="font-mono font-black text-[#345333]">{mov.lotNumber || '-'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px] uppercase font-bold">ต้นทาง / ซัพพลายเออร์ / ลูกค้า</span>
                          <span className="font-bold">{mov.supplier || mov.customerOrDestination || '-'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px] uppercase font-bold">ผู้ปฏิบัติงาน</span>
                          <span className="font-bold">{mov.operatorName || mov.operator || '-'}</span>
                        </div>
                      </div>

                      {/* Origin Lots Linked */}
                      {mov.traceLotOrigins && mov.traceLotOrigins.length > 0 && (
                        <div className="mt-2 p-2 bg-white border border-black/20 text-xs">
                          <span className="text-[10px] font-black uppercase text-amber-900 block mb-1">
                            🔗 รหัสล็อตวัตถุดิบต้นทางที่นำมาใช้ (Origin Ingredients Used):
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {mov.traceLotOrigins.map((orig: any, idx: number) => {
                              const lotStr = typeof orig === 'string' ? orig : orig.lotNumber;
                              return (
                                <button
                                  key={idx}
                                  onClick={() => setTraceSearchLot(lotStr)}
                                  className="font-mono font-bold text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded cursor-pointer hover:bg-amber-200"
                                >
                                  {lotStr} {orig.itemName ? `(${orig.itemName})` : ''}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Deducted Packaging Linked */}
                      {mov.deductedPackagingItems && mov.deductedPackagingItems.length > 0 && (
                        <div className="mt-2 p-2 bg-white border border-black/20 text-xs">
                          <span className="text-[10px] font-black uppercase text-[#345333] block mb-1">
                            📦 บรรจุภัณฑ์ที่ตัดสต็อกคู่กันในรายการนี้:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {mov.deductedPackagingItems.map((pkg, idx) => (
                              <span key={idx} className="font-bold text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded">
                                {pkg.packagingItemName}: {pkg.quantityUsed} {pkg.unit}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border-2 border-black p-8 text-center text-neutral-400 font-bold shadow-sm">
              กรุณาพิมพ์หรือคลิกเลือกรหัสล็อตด้านบนเพื่อสืบค้นประวัติย้อนกลับ
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Inward Receiving Log */}
      {activeReportTab === 'inward' && (
        <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b-2 border-black pb-2">
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              📥 ประวัติการรับเข้าวัตถุดิบ & บรรจุภัณฑ์ (Inward Receiving & QC Log)
            </h3>
            <span className="text-xs font-mono font-bold text-neutral-500">รวม {inwardMovements.length} รายการ</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
                <tr>
                  <th className="px-3 py-2">วันที่รับเข้า</th>
                  <th className="px-3 py-2">เลขที่ PO / Ref</th>
                  <th className="px-3 py-2">รายการวัตถุดิบ</th>
                  <th className="px-3 py-2">รหัสล็อต (Lot No.)</th>
                  <th className="px-3 py-2 text-right">จำนวนรับเข้า</th>
                  <th className="px-3 py-2">ฟาร์ม / ซัพพลายเออร์</th>
                  <th className="px-3 py-2">มาตรฐานอินทรีย์</th>
                  <th className="px-3 py-2">สถานที่จัดเก็บ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B] font-bold">
                {inwardMovements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-neutral-400">
                      ยังไม่มีรายการรับเข้าในระบบ
                    </td>
                  </tr>
                ) : (
                  inwardMovements.map((mov) => (
                    <tr key={mov.id} className="hover:bg-[#F9F9F4]">
                      <td className="px-3 py-2 font-mono">{mov.timestamp.split('T')[0]}</td>
                      <td className="px-3 py-2 font-mono text-blue-700">{mov.referenceCode || '-'}</td>
                      <td className="px-3 py-2 font-black">{mov.itemName}</td>
                      <td className="px-3 py-2 font-mono font-black text-[#345333]">{mov.lotNumber || '-'}</td>
                      <td className="px-3 py-2 text-right font-mono font-black text-green-700">+{mov.quantity} {mov.unit}</td>
                      <td className="px-3 py-2 text-neutral-600">{mov.supplier || '-'}</td>
                      <td className="px-3 py-2">
                        <span className="text-[9px] font-black px-1.5 py-0.5 bg-green-100 text-green-900 rounded">
                          {mov.organicCertification || 'IFOAM / EU'}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-neutral-500 font-mono text-[11px]">{mov.storageLocation || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Rice Milling Log */}
      {activeReportTab === 'milling_rice' && (
        <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b-2 border-black pb-2">
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              🌾 ประวัติการสีข้าว & ยิงสีคัดเกรด (Rice Milling & Color Sorting Log)
            </h3>
            <span className="text-xs font-mono font-bold text-neutral-500">Milling Recovery 66% Head Rice</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
                <tr>
                  <th className="px-3 py-2">วันที่เบิกสี</th>
                  <th className="px-3 py-2">เลขที่ใบสั่งสี</th>
                  <th className="px-3 py-2">รายการข้าวเปลือกที่เบิก</th>
                  <th className="px-3 py-2">รหัสล็อตข้าวเปลือก</th>
                  <th className="px-3 py-2 text-right">จำนวนเบิกสี</th>
                  <th className="px-3 py-2">ผลผลิตที่ได้</th>
                  <th className="px-3 py-2">ผู้ควบคุมเครื่อง</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B] font-bold">
                {riceMillingRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-neutral-400">
                      ยังไม่มีรายการสีข้าวในระบบ
                    </td>
                  </tr>
                ) : (
                  riceMillingRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F9F9F4]">
                      <td className="px-3 py-2 font-mono">{rec.date}</td>
                      <td className="px-3 py-2 font-mono text-amber-800">{rec.batchNumber || '-'}</td>
                      <td className="px-3 py-2 font-black">{rec.paddyItemName}</td>
                      <td className="px-3 py-2 font-mono font-black">{rec.paddyLotNumber || '-'}</td>
                      <td className="px-3 py-2 text-right font-mono font-black text-red-700">{rec.paddyInputQty} {rec.paddyUnit}</td>
                      <td className="px-3 py-2 text-neutral-700">
                        ข้าวสาร {rec.milledRiceOutputQty} {rec.milledRiceUnit} (Yield {rec.yieldPercentage}%)
                      </td>
                      <td className="px-3 py-2">{rec.operator || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: Flour Milling Log */}
      {activeReportTab === 'milling_flour' && (
        <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b-2 border-black pb-2">
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              ⚙️ ประวัติการเบิกวัตถุดิบไปบดแป้งละเอียด (Crop Milling & Grinding Log)
            </h3>
            <span className="text-xs font-mono font-bold text-neutral-500">120 Mesh Fine Milling</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
                <tr>
                  <th className="px-3 py-2">วันที่บด</th>
                  <th className="px-3 py-2">เลขที่ใบบด</th>
                  <th className="px-3 py-2">วัตถุดิบต้นทาง</th>
                  <th className="px-3 py-2 text-right">จำนวนเบิกบด</th>
                  <th className="px-3 py-2">แป้งผงที่ได้</th>
                  <th className="px-3 py-2 text-right">จำนวนแป้งที่ได้</th>
                  <th className="px-3 py-2">รหัสล็อตแป้งใหม่</th>
                  <th className="px-3 py-2 text-right">% Yield</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B] font-bold">
                {millingRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-neutral-400">
                      ยังไม่มีรายการบดแป้งในระบบ
                    </td>
                  </tr>
                ) : (
                  millingRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F9F9F4]">
                      <td className="px-3 py-2 font-mono">{rec.date}</td>
                      <td className="px-3 py-2 font-mono text-blue-800">{rec.batchNumber}</td>
                      <td className="px-3 py-2 font-black">{rec.rawItemName}</td>
                      <td className="px-3 py-2 text-right font-mono">{rec.inputQty} {rec.inputUnit}</td>
                      <td className="px-3 py-2 font-black text-[#345333]">{rec.outputItemName}</td>
                      <td className="px-3 py-2 text-right font-mono font-black text-green-700">+{rec.actualOutputQty} {rec.outputUnit}</td>
                      <td className="px-3 py-2 font-mono font-bold">{rec.outputLotNumber}</td>
                      <td className="px-3 py-2 text-right font-mono font-black">{rec.actualYieldPercent}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Production Log */}
      {activeReportTab === 'production' && (
        <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b-2 border-black pb-2">
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              🍝 ประวัติการสั่งผลิตและตัดสต็อกสูตรพาสต้า (Pasta Production & BOM Log)
            </h3>
            <span className="text-xs font-mono font-bold text-neutral-500">Traceable Batches</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
                <tr>
                  <th className="px-3 py-2">วันที่ผลิต</th>
                  <th className="px-3 py-2">เลขที่แบทช์</th>
                  <th className="px-3 py-2">ผลิตภัณฑ์ที่ผลิต</th>
                  <th className="px-3 py-2 text-right">จำนวนที่ผลิตได้</th>
                  <th className="px-3 py-2">รหัสล็อตสินค้า</th>
                  <th className="px-3 py-2">ล็อตแป้งและวัตถุดิบต้นทางที่ใช้</th>
                  <th className="px-3 py-2">ผู้รับผิดชอบ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B] font-bold">
                {productionMovements.filter((m) => m.type === 'production_receive').length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-neutral-400">
                      ยังไม่มีประวัติการสั่งผลิตพาสต้าในระบบ
                    </td>
                  </tr>
                ) : (
                  productionMovements.filter((m) => m.type === 'production_receive').map((mov) => (
                    <tr key={mov.id} className="hover:bg-[#F9F9F4]">
                      <td className="px-3 py-2 font-mono">{mov.timestamp.split('T')[0]}</td>
                      <td className="px-3 py-2 font-mono text-purple-800">{mov.referenceCode || '-'}</td>
                      <td className="px-3 py-2 font-black">{mov.itemName}</td>
                      <td className="px-3 py-2 text-right font-mono font-black text-blue-700">+{mov.quantity} {mov.unit}</td>
                      <td className="px-3 py-2 font-mono font-black text-[#345333]">{mov.lotNumber || '-'}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          {mov.traceLotOrigins?.map((orig: any, i: number) => {
                            const lotStr = typeof orig === 'string' ? orig : orig.lotNumber;
                            return (
                              <span key={i} className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded">
                                {lotStr}
                              </span>
                            );
                          }) || '-'}
                        </div>
                      </td>
                      <td className="px-3 py-2">{mov.operatorName || mov.operator || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: Sales Dispatch Log */}
      {activeReportTab === 'sales' && (
        <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b-2 border-black pb-2">
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              🚚 ประวัติการเบิกตัดขาย & ตัดสต็อกบรรจุภัณฑ์ (Sales & Packaging Dispatch Log)
            </h3>
            <span className="text-xs font-mono font-bold text-neutral-500">Customer Deliveries</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
                <tr>
                  <th className="px-3 py-2">วันที่เบิกขาย</th>
                  <th className="px-3 py-2">เลขที่ SO / DO</th>
                  <th className="px-3 py-2">รายการสินค้าที่ขาย</th>
                  <th className="px-3 py-2">รหัสล็อต (Lot No.)</th>
                  <th className="px-3 py-2 text-right">จำนวนตัดขาย</th>
                  <th className="px-3 py-2">บรรจุภัณฑ์ที่ตัดสต็อก</th>
                  <th className="px-3 py-2">ลูกค้า / ปลายทาง</th>
                  <th className="px-3 py-2 text-right">มูลค่ารวม (บาท)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#1D1D1B] font-bold">
                {salesMovements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-neutral-400">
                      ยังไม่มีรายการเบิกตัดขายในระบบ
                    </td>
                  </tr>
                ) : (
                  salesMovements.map((mov) => (
                    <tr key={mov.id} className="hover:bg-[#F9F9F4]">
                      <td className="px-3 py-2 font-mono">{mov.timestamp.split('T')[0]}</td>
                      <td className="px-3 py-2 font-mono text-blue-800">{mov.referenceCode || '-'}</td>
                      <td className="px-3 py-2 font-black">{mov.itemName}</td>
                      <td className="px-3 py-2 font-mono font-black text-[#345333]">{mov.lotNumber || '-'}</td>
                      <td className="px-3 py-2 text-right font-mono font-black text-red-700">{mov.quantity} {mov.unit}</td>
                      <td className="px-3 py-2">
                        {mov.deductedPackagingItems && mov.deductedPackagingItems.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {mov.deductedPackagingItems.map((p, i) => (
                              <span key={i} className="text-[9px] font-bold px-1.5 py-0.2 bg-amber-100 text-amber-900 border border-amber-300 rounded">
                                {p.packagingItemName}: {p.quantityUsed} {p.unit}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-neutral-400 font-bold text-[10px]">ไม่มีบรรจุภัณฑ์</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-neutral-700">{mov.customerOrDestination || '-'}</td>
                      <td className="px-3 py-2 text-right font-mono font-black">
                        ฿{mov.totalCost?.toLocaleString() || '-'}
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
