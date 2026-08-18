import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { StockItem, ItemCategory } from '../types';
import { 
  Boxes, 
  Search, 
  Plus, 
  Edit3, 
  ShieldCheck, 
  ArrowUpDown,
  LayoutGrid,
  List,
  Wheat,
  ShoppingBag,
  ArrowRight,
  TrendingDown,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X
} from 'lucide-react';

interface InventoryViewProps {
  onNavigate?: (tab: string, itemId?: string) => void;
  onNavigateToReceive?: (itemId: string) => void;
  onOpenAddMaterial?: (cat?: ItemCategory) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ 
  onNavigate,
  onNavigateToReceive,
  onOpenAddMaterial 
}) => {
  const handleNavReceive = (itemId: string) => {
    if (onNavigate) {
      onNavigate('receive', itemId);
    } else if (onNavigateToReceive) {
      onNavigateToReceive(itemId);
    }
  };
  const { items, lowStockAlerts, adjustStockQuantity, deleteStockItem, currentOperator } = useStock();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'stock_asc' | 'stock_desc' | 'name' | 'value'>('stock_asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table'); // Default to table for notebook productivity

  // Selected item for details/adjust modal
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustNewQty, setAdjustNewQty] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<string>('Weekly Cycle Count (ตรวจนับประจำสัปดาห์)');

  // Item deletion state
  const [itemToDelete, setItemToDelete] = useState<StockItem | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredItems = items
    .filter((item) => {
      if (activeTab === 'alerts') return item.currentStock <= item.minStockAlert;
      if (activeTab === 'raw') return item.category === 'raw_material';
      if (activeTab === 'proc') return item.category === 'processed_intermediate';
      if (activeTab === 'pkg') return item.category === 'packaging';
      if (activeTab === 'fg') return item.category === 'finished_good';
      return true;
    })
    .filter((item) => {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.storageLocation.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'stock_asc') return (a.currentStock / a.minStockAlert) - (b.currentStock / b.minStockAlert);
      if (sortBy === 'stock_desc') return b.currentStock - a.currentStock;
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'th');
      if (sortBy === 'value') return (b.currentStock * b.costPerUnit) - (a.currentStock * a.costPerUnit);
      return 0;
    });

  const handleOpenAdjust = (item: StockItem) => {
    setSelectedItem(item);
    setAdjustNewQty(item.currentStock);
    setIsAdjustModalOpen(true);
  };

  const handleConfirmAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    adjustStockQuantity({
      itemId: selectedItem.id,
      newStockQty: adjustNewQty,
      reason: adjustReason,
      operatorName: currentOperator
    });

    setIsAdjustModalOpen(false);
  };

  const handleOpenDelete = (item: StockItem) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    const res = deleteStockItem(itemToDelete.id);
    setIsDeleteModalOpen(false);
    setItemToDelete(null);
    if (res.success) {
      setNotification({ type: 'success', text: res.message });
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const rawCount = items.filter((i) => i.category === 'raw_material').length;
  const procCount = items.filter((i) => i.category === 'processed_intermediate').length;
  const pkgCount = items.filter((i) => i.category === 'packaging').length;
  const fgCount = items.filter((i) => i.category === 'finished_good').length;

  return (
    <div className="space-y-5 pb-12">
      {/* Toast Notification */}
      {notification && (
        <div className={`p-3 border-2 border-black flex items-center justify-between text-xs font-black shadow-md ${
          notification.type === 'success' ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-red-50 text-red-600'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{notification.text}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-black hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* View Header with Add Material Action */}
      <div className="bg-white border-2 border-black p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded flex items-center justify-center font-black text-lg flex-shrink-0">
            ■
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-[#1D1D1B]">
                คลังสต็อกรวม & จัดการรายการ (Master Inventory)
              </h2>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#F2F2EB] text-[#345333] border border-black/10 hidden sm:inline-block">
                {items.length} รายการ
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-[0.16em] opacity-50 mt-0.5">
              Live Stock Level Monitoring, Cycle Count Adjustments, Add & Delete SKU Records
            </p>
          </div>
        </div>

        {onOpenAddMaterial && (
          <button
            onClick={() => onOpenAddMaterial('raw_material')}
            className="px-4 py-2.5 bg-[#345333] hover:bg-[#284127] text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1.5 cursor-pointer shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ เพิ่มวัตถุดิบ/SKU ใหม่</span>
          </button>
        )}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white border-2 border-black p-4 shadow-sm space-y-3">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'all', label: 'ทั้งหมด (All)', count: items.length },
            { id: 'alerts', label: '⚠️ สต็อกต่ำกว่าเกณฑ์ (Alerts)', count: lowStockAlerts.length, isAlert: true },
            { id: 'raw', label: '🌾 วัตถุดิบสด/แห้ง', count: rawCount },
            { id: 'proc', label: '✨ แป้งบดละเอียด', count: procCount },
            { id: 'pkg', label: '📦 บรรจุภัณฑ์', count: pkgCount },
            { id: 'fg', label: '🍝 พาสต้าสำเร็จรูป (FG)', count: fgCount }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded text-xs font-black uppercase tracking-wider whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? tab.isAlert
                    ? 'bg-[#FF5252] text-white shadow'
                    : 'bg-black text-white shadow'
                  : 'bg-[#F9F9F4] text-[#1D1D1B] hover:bg-[#F2F2EB] border-2 border-black/20'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded text-[10px] font-black ${
                activeTab === tab.id
                  ? 'bg-white/20 text-white'
                  : 'bg-black/10 text-[#1D1D1B]'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Sort Controls for Laptop */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-black/10">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ค้นหารหัส SKU, ชื่อวัตถุดิบ, ไซโล, ฟาร์ม..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F9F9F4] border-2 border-black rounded pl-9 pr-3 py-1.5 text-xs font-bold text-[#1D1D1B] placeholder-neutral-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-1.5 bg-[#F9F9F4] border-2 border-black rounded px-2.5 py-1 text-xs font-bold text-[#1D1D1B]">
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-bold text-[#1D1D1B] focus:outline-none cursor-pointer"
              >
                <option value="stock_asc">เรียง: สต็อกน้อยสุดขึ้นก่อน</option>
                <option value="stock_desc">เรียง: สต็อกมากสุดขึ้นก่อน</option>
                <option value="name">เรียง: ก-ฮ / A-Z</option>
                <option value="value">เรียง: มูลค่ารวมคงเหลือมากสุด</option>
              </select>
            </div>

            <div className="flex items-center bg-[#F9F9F4] border-2 border-black rounded p-0.5">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded transition cursor-pointer ${viewMode === 'table' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'}`}
                title="โหมดตารางสำหรับโน๊ตบุ๊ค (Table View)"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded transition cursor-pointer ${viewMode === 'cards' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'}`}
                title="โหมดการ์ด (Card View)"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stock Items View - Optimized Table View for Notebook */}
      {viewMode === 'table' ? (
        <div className="bg-white border-2 border-black shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1D1D1B]">
            <thead className="bg-[#F2F2EB] uppercase font-black border-b-2 border-black text-[10px] tracking-wider">
              <tr>
                <th className="p-3">รหัส SKU</th>
                <th className="p-3">ชื่อวัตถุดิบ / สินค้า</th>
                <th className="p-3">หมวดหมู่</th>
                <th className="p-3">ไซโล / คลัง</th>
                <th className="p-3 text-right">สต็อกคงเหลือ</th>
                <th className="p-3 text-right">จุดเตือนขั้นต่ำ</th>
                <th className="p-3 text-right">ราคา/หน่วย</th>
                <th className="p-3 text-right">มูลค่ารวม</th>
                <th className="p-3">มาตรฐานอินทรีย์</th>
                <th className="p-3 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 font-bold">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-neutral-400 font-bold">
                    ไม่พบรายการสินค้าหรือวัตถุดิบในหมวดนี้
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLow = item.currentStock <= item.minStockAlert;
                  const totalVal = item.currentStock * item.costPerUnit;

                  return (
                    <tr key={item.id} className={`hover:bg-[#F9F9F4] ${isLow ? 'bg-[#FFFBFB]' : ''}`}>
                      <td className="p-3 font-mono text-[11px] font-black">{item.code}</td>
                      <td className="p-3">
                        <div className="font-black uppercase text-[#1D1D1B]">{item.name}</div>
                        <div className="text-[10px] text-neutral-400 font-normal">{item.supplier}</div>
                      </td>
                      <td className="p-3">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-black text-white whitespace-nowrap">
                          {item.category === 'raw_material' ? 'วัตถุดิบสด' : item.category === 'processed_intermediate' ? 'แป้งแปรรูป' : item.category === 'packaging' ? 'บรรจุภัณฑ์' : 'พาสต้า FG'}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-neutral-600 whitespace-nowrap">
                        {item.storageLocation}
                      </td>
                      <td className="p-3 text-right font-mono">
                        <span className={`font-black text-sm ${isLow ? 'text-[#FF5252]' : 'text-[#1D1D1B]'}`}>
                          {item.currentStock.toLocaleString()} {item.unit}
                        </span>
                        {isLow && (
                          <span className="block text-[9px] text-[#FF5252] font-black uppercase">ต่ำกว่าเกณฑ์</span>
                        )}
                      </td>
                      <td className="p-3 text-right font-mono text-neutral-500">
                        {item.minStockAlert.toLocaleString()} {item.unit}
                      </td>
                      <td className="p-3 text-right font-mono">฿{item.costPerUnit}</td>
                      <td className="p-3 text-right font-mono font-black text-[#1D1D1B]">
                        ฿{totalVal.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                      </td>
                      <td className="p-3 text-[#345333] text-[10px] font-black uppercase whitespace-nowrap">
                        {item.organicCertification}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenAdjust(item)}
                            className="px-2 py-1 bg-[#F2F2EB] hover:bg-neutral-300 border border-black text-[11px] font-black rounded cursor-pointer"
                            title="ปรับยอดตรวจนับจริง (Cycle Count)"
                          >
                            ปรับยอด
                          </button>
                          {(item.category === 'raw_material' || item.category === 'packaging') && (
                            <button
                              onClick={() => handleNavReceive(item.id)}
                              className="px-2 py-1 bg-black hover:bg-neutral-800 text-white text-[11px] font-black rounded cursor-pointer"
                              title="รับเข้าสต็อกเพิ่ม"
                            >
                              + รับเข้า
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenDelete(item)}
                            className="p-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-300 hover:border-red-600 rounded transition cursor-pointer"
                            title="ลบรายการนี้ออกจากระบบ (Delete Item)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot className="bg-[#F2F2EB] font-black text-xs text-[#1D1D1B] border-t-2 border-black">
              <tr>
                <td colSpan={7} className="p-3 text-right uppercase tracking-wider">
                  มูลค่าสินทรัพย์คลังสินค้ารวมทั้งหมด ({filteredItems.length} รายการ):
                </td>
                <td className="p-3 text-right font-mono text-base font-black">
                  ฿{filteredItems.reduce((acc, curr) => acc + (curr.currentStock * curr.costPerUnit), 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                </td>
                <td colSpan={2} className="p-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        /* Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isLow = item.currentStock <= item.minStockAlert;
            const percent = Math.min(100, Math.round((item.currentStock / item.minStockAlert) * 100));

            return (
              <div
                key={item.id}
                className={`bg-white border-2 rounded-none p-4 shadow-sm flex flex-col justify-between transition-all ${
                  isLow ? 'border-[#FF5252] bg-[#FFFBFB]' : 'border-black'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-black text-white">
                      {item.storageLocation}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isLow ? (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#FFEBEE] text-[#FF5252] border border-[#FF5252]">
                          ⚠️ Low
                        </span>
                      ) : (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#E8F5E9] text-[#2E7D32]">
                          Optimal
                        </span>
                      )}
                      <button
                        onClick={() => handleOpenDelete(item)}
                        className="p-1 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-300 hover:border-red-600 rounded transition cursor-pointer"
                        title="ลบรายการนี้"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-black uppercase text-[#1D1D1B] leading-snug">{item.name}</h3>
                  <p className="text-[11px] font-mono font-bold text-neutral-500 mt-0.5">{item.code}</p>
                  <p className="text-[11px] font-bold text-neutral-400 mt-1">{item.supplier}</p>
                </div>

                <div className="mt-3 pt-3 border-t-2 border-black/10 space-y-2">
                  <div className="flex items-end justify-between font-mono">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400">Current Stock</span>
                      <p className={`text-xl font-black ${isLow ? 'text-[#FF5252]' : 'text-[#1D1D1B]'}`}>
                        {item.currentStock.toLocaleString()} <span className="text-xs font-bold text-neutral-500">{item.unit}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400">Min Alert</span>
                      <p className="text-xs font-black text-neutral-600">
                        {item.minStockAlert.toLocaleString()} {item.unit}
                      </p>
                    </div>
                  </div>

                  <div className="w-full h-1.5 bg-[#F2F2EB] border border-black/20 overflow-hidden">
                    <div
                      className={`h-full ${
                        percent < 40 ? 'bg-[#FF5252]' : percent < 100 ? 'bg-[#FFB300]' : 'bg-[#2E7D32]'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-bold text-neutral-500 pt-1">
                    <span className="text-[#345333] font-black flex items-center gap-1 uppercase">
                      <ShieldCheck className="w-3 h-3" />
                      {item.organicCertification}
                    </span>
                    <span className="font-mono font-bold">Val: ฿{(item.currentStock * item.costPerUnit).toLocaleString('th-TH', { maximumFractionDigits: 0 })}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => handleOpenAdjust(item)}
                      className="py-1.5 bg-[#F2F2EB] hover:bg-neutral-200 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>ปรับยอด</span>
                    </button>
                    {(item.category === 'raw_material' || item.category === 'packaging') ? (
                      <button
                        onClick={() => handleNavReceive(item.id)}
                        className="py-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1 cursor-pointer shadow"
                      >
                        <span>+ รับเข้า</span>
                      </button>
                    ) : (
                      <div className="py-1.5 bg-neutral-100 border border-neutral-300 text-neutral-400 text-center text-xs font-bold rounded">
                        FG Stock
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Adjust Quantity Modal */}
      {isAdjustModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-none p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b-2 border-black pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                  Audit Cycle Count
                </span>
                <h3 className="text-lg font-black uppercase italic tracking-tight text-[#1D1D1B]">
                  ปรับยอดสต็อกจริง: {selectedItem.name}
                </h3>
                <p className="text-xs font-mono text-neutral-500 font-bold">
                  SKU: {selectedItem.code} | สต็อกเดิม: {selectedItem.currentStock} {selectedItem.unit}
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmAdjust} className="space-y-4 text-xs font-bold">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                  ยอดนับจริงในคลัง (New Physical Count) ({selectedItem.unit}) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={adjustNewQty}
                  onChange={(e) => setAdjustNewQty(Number(e.target.value))}
                  className="w-full bg-[#F9F9F4] border-2 border-black rounded px-3 py-2 text-lg font-mono font-black text-[#1D1D1B] focus:bg-white focus:outline-none"
                />
                <div className="flex justify-between items-center text-[10px] text-neutral-500 mt-1">
                  <span>ผลต่าง (Variance):</span>
                  <span className={`font-mono font-black text-xs ${adjustNewQty - selectedItem.currentStock < 0 ? 'text-[#FF5252]' : 'text-[#2E7D32]'}`}>
                    {adjustNewQty - selectedItem.currentStock > 0 ? `+${adjustNewQty - selectedItem.currentStock}` : adjustNewQty - selectedItem.currentStock} {selectedItem.unit}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#1D1D1B] mb-1">
                  สาเหตุในการปรับยอด *
                </label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full bg-[#F9F9F4] border-2 border-black rounded px-3 py-2 text-xs font-bold text-[#1D1D1B] focus:outline-none cursor-pointer"
                >
                  <option value="Weekly Cycle Count (ตรวจนับประจำสัปดาห์)">Weekly Cycle Count (ตรวจนับประจำสัปดาห์)</option>
                  <option value="Moisture Evaporation (สูญเสียน้ำหนักจากการระเหยความชื้น)">Moisture Evaporation (สูญเสียน้ำหนักจากการระเหยความชื้น)</option>
                  <option value="QC Sampling (เบิกตัวอย่างตรวจสอบคุณภาพห้องแล็บ)">QC Sampling (เบิกตัวอย่างตรวจสอบคุณภาพห้องแล็บ)</option>
                  <option value="Packaging Damage (บรรจุภัณฑ์ชำรุดเสียหาย)">Packaging Damage (บรรจุภัณฑ์ชำรุดเสียหาย)</option>
                  <option value="Correction of Entry Error (แก้ไขข้อผิดพลาดตอนคีย์รับเข้า)">Correction of Entry Error (แก้ไขข้อผิดพลาดตอนคีย์รับเข้า)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 border-2 border-black text-[#1D1D1B] text-xs font-bold hover:bg-[#F2F2EB] rounded cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded cursor-pointer shadow"
                >
                  บันทึกยอดนับจริง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Item Confirmation Modal */}
      {isDeleteModalOpen && itemToDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <h3 className="font-black text-base uppercase text-red-600 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span>ยืนยันการลบรายการสินค้า / วัตถุดิบ</span>
              </h3>
            </div>

            <div className="p-3 bg-[#F9F9F4] border-2 border-black space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 font-bold">รหัส SKU:</span>
                <span className="font-mono font-black text-black">{itemToDelete.code}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 font-bold">ชื่อรายการ:</span>
                <span className="font-black text-black">{itemToDelete.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 font-bold">หมวดหมู่:</span>
                <span className="font-bold text-black">
                  {itemToDelete.category === 'raw_material' ? 'วัตถุดิบเกษตรอินทรีย์' : 
                   itemToDelete.category === 'processed_intermediate' ? 'แป้งแปรรูป' : 
                   itemToDelete.category === 'packaging' ? 'บรรจุภัณฑ์' : 'สินค้าสำเร็จรูป FG'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 font-bold">จุดจัดเก็บ:</span>
                <span className="font-mono text-black">{itemToDelete.storageLocation}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-black/10">
                <span className="text-neutral-500 font-bold">ยอดคงเหลือปัจจุบัน:</span>
                <span className={`font-mono font-black ${itemToDelete.currentStock > 0 ? 'text-amber-700' : 'text-neutral-700'}`}>
                  {itemToDelete.currentStock.toLocaleString()} {itemToDelete.unit}
                </span>
              </div>
            </div>

            {itemToDelete.currentStock > 0 && (
              <p className="text-xs text-amber-700 font-bold bg-amber-50 p-2.5 border border-amber-300">
                ⚠️ คำเตือน: รายการนี้มียอดคงเหลืออยู่ในคลัง {itemToDelete.currentStock} {itemToDelete.unit} เมื่อลบรายการนี้แล้ว ข้อมูล SKU นี้จะถูกนำออกจากระบบคลังสินค้า
              </p>
            )}

            <p className="text-xs text-neutral-600 font-bold">
              คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้ออกจากฐานข้อมูลโรงงาน? (การกระทำนี้ไม่สามารถย้อนกลับได้)
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-black/10">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setItemToDelete(null);
                }}
                className="px-4 py-2 border-2 border-black text-[#1D1D1B] font-black text-xs uppercase rounded cursor-pointer hover:bg-neutral-200"
              >
                ยกเลิก (Cancel)
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 text-white font-black text-xs uppercase tracking-wider rounded cursor-pointer hover:bg-red-700 flex items-center gap-1.5 shadow"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ยืนยันลบรายการ (Delete)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

