import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  AlertTriangle, 
  CheckCircle2, 
  Wheat, 
  ShoppingBag, 
  Utensils, 
  Truck,
  ArrowRight,
  Sparkles,
  Boxes,
  Activity,
  Plus,
  QrCode,
  Keyboard,
  Layers,
  Search,
  Filter,
  PackageCheck,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'motion/react';
import { StockItem } from '../types';

interface DashboardViewProps {
  onNavigate: (tab: string, preselectedItemId?: string) => void;
  onOpenAddMaterial?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenAddMaterial }) => {
  const { items, movements, lowStockAlerts, riceMillingRecords, millingRecords } = useStock();

  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [stockSearchQuery, setStockSearchQuery] = useState('');

  // Category Filtering
  const riceItems = items.filter((i) => i.subCategory === 'rice_paddy' || i.subCategory === 'rice_milled');
  const farmCropItems = items.filter((i) => i.category === 'raw_material' && (i.subCategory === 'vegetable' || i.subCategory === 'fruit' || i.subCategory === 'herb'));
  const processedFlours = items.filter((i) => i.category === 'processed_intermediate');
  const packagingItems = items.filter((i) => i.category === 'packaging');
  const finishedGoods = items.filter((i) => i.category === 'finished_good' || i.subCategory === 'pasta_bulk');

  // Aggregates
  const totalRiceWeightKg = riceItems.reduce((acc, curr) => acc + curr.currentStock, 0);
  const totalCropWeightKg = farmCropItems.reduce((acc, curr) => acc + curr.currentStock, 0);
  const totalFlourWeightKg = processedFlours.reduce((acc, curr) => acc + curr.currentStock, 0);
  const totalPackagingCount = packagingItems.reduce((acc, curr) => acc + curr.currentStock, 0);
  const totalFinishedGoodsCount = finishedGoods.reduce((acc, curr) => acc + curr.currentStock, 0);
  const totalStockValue = items.reduce((acc, curr) => acc + (curr.currentStock * curr.costPerUnit), 0);

  const recentMovements = movements.slice(0, 7);

  // Filter items for category breakdown display
  const getFilteredItems = () => {
    let filtered = items;
    if (activeCategoryTab === 'rice') filtered = riceItems;
    else if (activeCategoryTab === 'crops') filtered = farmCropItems;
    else if (activeCategoryTab === 'flours') filtered = processedFlours;
    else if (activeCategoryTab === 'packaging') filtered = packagingItems;
    else if (activeCategoryTab === 'finished') filtered = finishedGoods;

    if (stockSearchQuery.trim()) {
      filtered = filtered.filter(
        (i) =>
          i.name.toLowerCase().includes(stockSearchQuery.toLowerCase()) ||
          i.code.toLowerCase().includes(stockSearchQuery.toLowerCase()) ||
          i.storageLocation.toLowerCase().includes(stockSearchQuery.toLowerCase())
      );
    }
    return filtered;
  };

  const displayedItems = getFilteredItems();

  return (
    <div className="space-y-6 pb-12">
      {/* Notebook Quick Command Action Bar */}
      <div className="bg-white border-2 border-black p-3 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-[#345333] flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#345333] animate-pulse"></span>
            <span>Notebook Navigation & Operations:</span>
          </span>
          <span className="text-[11px] text-neutral-500 font-bold hidden md:inline">
            กดปุ่มตัวเลข 1-8 หรือคีย์ลัดบนแป้นพิมพ์
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenAddMaterial && (
            <button
              onClick={onOpenAddMaterial}
              className="px-3 py-1.5 bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ เพิ่มวัตถุดิบ/สินค้า [N]</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('receive')}
            className="px-3 py-1.5 bg-[#F2F2EB] hover:bg-neutral-300 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
          >
            <span>↓ รับเข้า [2]</span>
          </button>

          <button
            onClick={() => onNavigate('rice_milling')}
            className="px-3 py-1.5 bg-[#F2F2EB] hover:bg-neutral-300 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
          >
            <span>🌾 สีข้าว/ยิงสี [3]</span>
          </button>

          <button
            onClick={() => onNavigate('milling')}
            className="px-3 py-1.5 bg-[#F2F2EB] hover:bg-neutral-300 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
          >
            <span>⚙ บดแป้ง [4]</span>
          </button>

          <button
            onClick={() => onNavigate('production')}
            className="px-3 py-1.5 bg-[#F2F2EB] hover:bg-neutral-300 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
          >
            <span>⚡ สั่งผลิตพาสต้า [5]</span>
          </button>

          <button
            onClick={() => onNavigate('sales')}
            className="px-3 py-1.5 bg-[#F2F2EB] hover:bg-neutral-300 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
          >
            <span>↑ เบิกตัดขาย [6]</span>
          </button>
        </div>
      </div>

      {/* Top 5 Primary KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Card 1: Rice Silos */}
        <div 
          onClick={() => setActiveCategoryTab('rice')}
          className={`p-3.5 sm:p-4 border-2 transition-all cursor-pointer bg-white ${
            activeCategoryTab === 'rice' ? 'border-black ring-2 ring-black bg-[#F2F2EB]' : 'border-black/20 hover:border-black'
          }`}
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-black tracking-widest text-[#345333] block">
              🌾 ข้าวเปลือก/ข้าวสาร
            </span>
            <span className="text-[10px] font-bold text-neutral-400 font-mono">{riceItems.length} ชนิด</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-mono text-[#1D1D1B] mt-1.5">
            {totalRiceWeightKg.toLocaleString()} <span className="text-xs font-bold text-neutral-500">กก.</span>
          </p>
          <span className="text-[10px] text-neutral-500 font-bold block mt-1">
            หอมมะลิ105 • ไรซ์เบอร์รี่ • กาบา
          </span>
        </div>

        {/* Card 2: Fresh Crops */}
        <div 
          onClick={() => setActiveCategoryTab('crops')}
          className={`p-3.5 sm:p-4 border-2 transition-all cursor-pointer bg-white ${
            activeCategoryTab === 'crops' ? 'border-black ring-2 ring-black bg-[#F2F2EB]' : 'border-black/20 hover:border-black'
          }`}
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-black tracking-widest text-emerald-800 block">
              🥬 ผัก/ผลไม้/สมุนไพร
            </span>
            <span className="text-[10px] font-bold text-neutral-400 font-mono">{farmCropItems.length} ชนิด</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-mono text-[#1D1D1B] mt-1.5">
            {totalCropWeightKg.toLocaleString()} <span className="text-xs font-bold text-neutral-500">กก.</span>
          </p>
          <span className="text-[10px] text-neutral-500 font-bold block mt-1">
            ผักเคล • กล้วยดิบ • บีทรูท • ขมิ้น
          </span>
        </div>

        {/* Card 3: Processed Flours */}
        <div 
          onClick={() => setActiveCategoryTab('flours')}
          className={`p-3.5 sm:p-4 border-2 transition-all cursor-pointer bg-white ${
            activeCategoryTab === 'flours' ? 'border-black ring-2 ring-black bg-[#F2F2EB]' : 'border-black/20 hover:border-black'
          }`}
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-black tracking-widest text-blue-800 block">
              ✨ แป้ง & ผงซูเปอร์ฟู้ด
            </span>
            <span className="text-[10px] font-bold text-neutral-400 font-mono">{processedFlours.length} ชนิด</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-mono text-[#1D1D1B] mt-1.5">
            {totalFlourWeightKg.toLocaleString()} <span className="text-xs font-bold text-neutral-500">กก.</span>
          </p>
          <span className="text-[10px] text-neutral-500 font-bold block mt-1">
            ความละเอียด 120 Mesh ฟู้ดเกรด
          </span>
        </div>

        {/* Card 4: Packaging Items */}
        <div 
          onClick={() => setActiveCategoryTab('packaging')}
          className={`p-3.5 sm:p-4 border-2 transition-all cursor-pointer bg-white ${
            activeCategoryTab === 'packaging' ? 'border-black ring-2 ring-black bg-[#F2F2EB]' : 'border-black/20 hover:border-black'
          }`}
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-black tracking-widest text-amber-800 block">
              📦 คลังบรรจุภัณฑ์
            </span>
            <span className="text-[10px] font-bold text-neutral-400 font-mono">{packagingItems.length} สเปก</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-mono text-[#1D1D1B] mt-1.5">
            {totalPackagingCount.toLocaleString()} <span className="text-xs font-bold text-neutral-500">ชิ้น</span>
          </p>
          <span className="text-[10px] text-neutral-500 font-bold block mt-1">
            ซอง Barrier • กล่อง • ฉลาก Organic
          </span>
        </div>

        {/* Card 5: Finished Pasta */}
        <div 
          onClick={() => setActiveCategoryTab('finished')}
          className={`p-3.5 sm:p-4 border-2 transition-all cursor-pointer bg-white col-span-2 lg:col-span-1 ${
            activeCategoryTab === 'finished' ? 'border-black ring-2 ring-black bg-[#F2F2EB]' : 'border-black/20 hover:border-black'
          }`}
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-black tracking-widest text-purple-800 block">
              🍝 พาสต้า Bulk & สำเร็จรูป
            </span>
            <span className="text-[10px] font-bold text-neutral-400 font-mono">{finishedGoods.length} รายการ</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-mono text-[#1D1D1B] mt-1.5">
            {totalFinishedGoodsCount.toLocaleString()} <span className="text-xs font-bold text-neutral-500">กก./กล่อง</span>
          </p>
          <span className="text-[10px] text-neutral-500 font-bold block mt-1">
            มูลค่าคลังรวม: ฿{(totalStockValue / 1000).toFixed(0)}k
          </span>
        </div>
      </div>

      {/* Critical Low-Stock Alerts Section */}
      {lowStockAlerts.length > 0 && (
        <div className="bg-[#FFF9C4] border-2 border-black p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-black/20 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0" />
              <div>
                <h3 className="text-xs sm:text-sm font-black uppercase text-[#1D1D1B]">
                  ระบบแจ้งเตือนวัตถุดิบและบรรจุภัณฑ์ใกล้หมด ({lowStockAlerts.length} รายการวิกฤต)
                </h3>
                <span className="text-[10px] text-neutral-600 font-bold">
                  ระดับสต็อกต่ำกว่าจุดสั่งซื้อขั้นต่ำ (Re-order Point) กรุณาดำเนินการรับเข้าหรือแปรรูปเพิ่ม
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockAlerts.map((alert) => (
              <div
                key={alert.item.id}
                className="bg-white border-2 border-black p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[9px] font-black px-1.5 py-0.5 bg-red-600 text-white rounded">
                      {alert.urgency === 'critical' ? 'วิกฤตด่วน' : 'เตือนใกล้หมด'}
                    </span>
                    <span className="text-[10px] font-mono font-black text-red-600">
                      ขาดอีก {alert.shortage} {alert.item.unit}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-[#1D1D1B] mt-1">{alert.item.name}</h4>
                  <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                    คงเหลือ: <span className="font-black text-black">{alert.item.currentStock}</span> / เกณฑ์ขั้นต่ำ: {alert.item.minStockAlert} {alert.item.unit}
                  </div>
                </div>

                <div className="flex gap-1.5 pt-1">
                  {alert.item.category === 'raw_material' || alert.item.category === 'packaging' ? (
                    <button
                      onClick={() => onNavigate('receive', alert.item.id)}
                      className="flex-1 py-1 bg-black hover:bg-neutral-800 text-white text-[10px] font-black uppercase rounded cursor-pointer text-center"
                    >
                      + สั่งรับเข้า [2]
                    </button>
                  ) : alert.item.category === 'processed_intermediate' ? (
                    <button
                      onClick={() => onNavigate('milling')}
                      className="flex-1 py-1 bg-[#345333] hover:bg-[#284127] text-white text-[10px] font-black uppercase rounded cursor-pointer text-center"
                    >
                      ⚙ สั่งบดแป้ง [4]
                    </button>
                  ) : (
                    <button
                      onClick={() => onNavigate('production')}
                      className="flex-1 py-1 bg-blue-700 hover:bg-blue-800 text-white text-[10px] font-black uppercase rounded cursor-pointer text-center"
                    >
                      ⚡ สั่งผลิต [5]
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Stock by Category Breakdown Table */}
      <div className="bg-white border-2 border-black shadow-sm">
        {/* Table Filter & Search Header */}
        <div className="p-4 border-b-2 border-black bg-[#FDFCF8] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-base">
              ภาพรวมจำนวนคงเหลือในสต็อก (Stock Count by Category)
            </h3>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-0.5">
              Organic Traceability • Specifications • Real-time Balances
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อสินค้า, SKU, ไซโลจัดเก็บ..."
              value={stockSearchQuery}
              onChange={(e) => setStockSearchQuery(e.target.value)}
              className="w-full bg-[#F9F9F4] border border-black/40 rounded pl-9 pr-3 py-1.5 text-xs font-bold text-[#1D1D1B] focus:outline-none focus:border-black"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex border-b-2 border-black overflow-x-auto bg-[#F9F9F4]">
          {[
            { id: 'all', label: 'ทั้งหมด', count: items.length },
            { id: 'rice', label: '🌾 ข้าวเปลือกและข้าวสารอินทรีย์', count: riceItems.length },
            { id: 'crops', label: '🥬 ผัก/ผลไม้/สมุนไพรสด', count: farmCropItems.length },
            { id: 'flours', label: '✨ แป้งและผงซูเปอร์ฟู้ด', count: processedFlours.length },
            { id: 'packaging', label: '📦 บรรจุภัณฑ์และสเปก', count: packagingItems.length },
            { id: 'finished', label: '🍝 พาสต้า Bulk & สำเร็จรูป', count: finishedGoods.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategoryTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-black uppercase whitespace-nowrap border-r border-black/20 cursor-pointer transition-colors flex items-center gap-2 ${
                activeCategoryTab === tab.id
                  ? 'bg-black text-white'
                  : 'text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                activeCategoryTab === tab.id ? 'bg-white/20 text-white' : 'bg-black/10 text-black'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Detailed Item List Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2F2EB] text-[#1D1D1B] text-[10px] uppercase font-black tracking-widest border-b border-black/20">
              <tr>
                <th className="px-3.5 py-2.5">รหัส SKU</th>
                <th className="px-3.5 py-2.5">ชื่อวัตถุดิบ / สินค้า</th>
                <th className="px-3.5 py-2.5">มาตรฐานรับรอง / สเปก</th>
                <th className="px-3.5 py-2.5">จุดจัดเก็บ / ไซโล</th>
                <th className="px-3.5 py-2.5 text-right">สต็อกคงเหลือ</th>
                <th className="px-3.5 py-2.5 text-right">เกณฑ์เตือน</th>
                <th className="px-3.5 py-2.5 text-right">ต้นทุน/หน่วย</th>
                <th className="px-3.5 py-2.5 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-[#1D1D1B]">
              {displayedItems.map((item) => {
                const isLow = item.currentStock <= item.minStockAlert;
                const isCritical = item.currentStock <= item.minStockAlert * 0.5;

                return (
                  <tr key={item.id} className="hover:bg-[#F9F9F4] transition">
                    <td className="px-3.5 py-2.5 font-mono font-black text-[11px]">
                      {item.code}
                    </td>

                    <td className="px-3.5 py-2.5">
                      <span className="font-black text-xs block text-[#1D1D1B]">{item.name}</span>
                      <span className="text-[10px] text-neutral-500 font-bold">{item.supplier}</span>
                    </td>

                    {/* Organic Certs or Packaging Spec */}
                    <td className="px-3.5 py-2.5">
                      {item.category === 'packaging' ? (
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-amber-900 block font-mono">
                            ขนาด: {item.packagingSize || 'ตามมาตรฐาน'}
                          </span>
                          <span className="text-[9px] text-neutral-500 block truncate max-w-[200px]">
                            สเปก: {item.packagingSpec || 'Food grade barrier'}
                          </span>
                        </div>
                      ) : item.organicCertifications && item.organicCertifications.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {item.organicCertifications.map((cert, idx) => (
                            <span
                              key={idx}
                              className="text-[9px] font-black px-1.5 py-0.2 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded"
                            >
                              {cert}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-neutral-400 font-bold">มาตรฐานฟาร์มอินทรีย์</span>
                      )}
                    </td>

                    <td className="px-3.5 py-2.5 font-mono text-[11px] text-neutral-700">
                      {item.storageLocation}
                    </td>

                    <td className="px-3.5 py-2.5 text-right font-mono font-black text-sm">
                      <span className={isLow ? 'text-red-600' : 'text-[#345333]'}>
                        {item.currentStock.toLocaleString()} {item.unit}
                      </span>
                    </td>

                    <td className="px-3.5 py-2.5 text-right font-mono text-neutral-500 text-xs">
                      {item.minStockAlert.toLocaleString()} {item.unit}
                    </td>

                    <td className="px-3.5 py-2.5 text-right font-mono text-xs font-bold">
                      ฿{item.costPerUnit.toLocaleString()}
                    </td>

                    <td className="px-3.5 py-2.5 text-center">
                      <span
                        className={`text-[9px] font-black px-2 py-0.5 uppercase rounded ${
                          isCritical
                            ? 'bg-red-200 text-red-900 border border-red-400'
                            : isLow
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-green-100 text-green-900 border border-green-300'
                        }`}
                      >
                        {isCritical ? 'วิกฤต' : isLow ? 'ใกล้หมด' : 'พร้อมใช้'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity Stream & Traceability Movements */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center border-b-2 border-black pb-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#345333]" />
            <h3 className="font-black uppercase tracking-tight text-[#1D1D1B] text-xs sm:text-sm">
              ประวัติความเคลื่อนไหวสต็อกล่าสุด (Recent Stock Movements & Traceability)
            </h3>
          </div>
          <span className="text-[10px] text-neutral-500 font-mono font-bold">
            Real-time Audit Trail
          </span>
        </div>

        <div className="space-y-2">
          {recentMovements.length === 0 ? (
            <div className="p-8 text-center bg-[#FDFCF8] border border-dashed border-black/30 rounded">
              <Boxes className="w-8 h-8 text-neutral-400 mx-auto mb-2 opacity-60" />
              <p className="text-xs font-bold text-neutral-600">
                ยังไม่มีประวัติความเคลื่อนไหวสต็อกในระบบ
              </p>
              <p className="text-[10px] text-neutral-400 mt-1">
                ระบบพร้อมสำหรับการรับเข้าวัตถุดิบจริง (กดปุ่ม "รับเข้า [2]" หรือกด "N" เพื่อเริ่มใช้งาน)
              </p>
            </div>
          ) : (
            recentMovements.map((mov) => {
              const isPositive = mov.quantity > 0;
              return (
                <div
                  key={mov.id}
                  className="p-2.5 bg-[#F9F9F4] border border-black/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-[9px] font-black px-1.5 py-0.5 uppercase rounded ${
                        mov.type === 'receive'
                          ? 'bg-green-700 text-white'
                          : mov.type === 'rice_milling_yield'
                          ? 'bg-amber-700 text-white'
                          : mov.type === 'production_receive'
                          ? 'bg-blue-700 text-white'
                          : 'bg-neutral-800 text-white'
                      }`}
                    >
                      {mov.type.replace(/_/g, ' ')}
                    </span>
                    <div>
                      <span className="font-black text-[#1D1D1B]">{mov.itemName}</span>
                      <span className="text-[10px] text-neutral-500 font-mono ml-2 font-bold">
                        Lot: {mov.lotNumber || 'N/A'} • {mov.referenceCode}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 text-right">
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {mov.date} ({mov.operatorName})
                    </span>
                    <span
                      className={`font-mono font-black text-xs ${
                        isPositive ? 'text-[#2E7D32]' : 'text-red-700'
                      }`}
                    >
                      {isPositive ? `+${mov.quantity}` : mov.quantity} {mov.unit}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
