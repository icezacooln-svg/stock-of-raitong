import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { StockItem } from '../types';
import { 
  QrCode, 
  Search, 
  X, 
  AlertTriangle, 
  Camera, 
  Wheat, 
  ShoppingBag, 
  Utensils, 
  Truck 
} from 'lucide-react';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab: (tab: string, itemId?: string) => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({ isOpen, onClose, onNavigateToTab }) => {
  const { items } = useStock();

  const [scanQuery, setScanQuery] = useState<string>('');
  const [scannedItem, setScannedItem] = useState<StockItem | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSearch = (query: string) => {
    setScanQuery(query);
    const q = query.trim().toLowerCase();
    if (!q) {
      setScannedItem(null);
      return;
    }

    const found = items.find(
      (i) =>
        i.code.toLowerCase().includes(q) ||
        i.qrBarcode.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        i.id.toLowerCase() === q
    );
    setScannedItem(found || null);
  };

  const handleQuickChipClick = (item: StockItem) => {
    handleSearch(item.code);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border-2 border-black rounded-none p-6 max-w-lg w-full shadow-2xl space-y-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-black text-white rounded flex items-center justify-center font-black">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase italic tracking-tighter text-[#1D1D1B]">
                Shop Floor Barcode / QR Lot Scanner
              </h3>
              <p className="text-[10px] uppercase font-bold tracking-widest text-neutral-500">
                Instant Traceability & Inventory Lookup
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-neutral-500 hover:text-black cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scanner Input / Camera Simulator */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              placeholder="Scan or input barcode, lot or SKU code..."
              value={scanQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full bg-[#F9F9F4] border-2 border-black rounded pl-10 pr-12 py-3 text-sm text-[#1D1D1B] font-mono font-bold placeholder-neutral-400 focus:bg-white focus:outline-none"
            />
            <button
              onClick={() => setIsCameraActive(!isCameraActive)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 bg-black hover:bg-neutral-800 text-white rounded cursor-pointer transition"
              title="Camera Scan"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Camera Scanning Viewfinder Simulation */}
          {isCameraActive && (
            <div className="p-6 bg-[#F9F9F4] border-2 border-black text-center space-y-3 relative overflow-hidden">
              <div className="w-48 h-32 mx-auto border-2 border-dashed border-black rounded relative flex items-center justify-center bg-white">
                <div className="w-full h-0.5 bg-black absolute animate-pulse" />
                <span className="text-[10px] text-neutral-500 font-mono font-bold uppercase">Scanning Viewfinder...</span>
              </div>
              <p className="text-xs text-neutral-500 font-bold uppercase">Point camera at QR code on sack or parcel</p>
            </div>
          )}
        </div>

        {/* Quick Sample Scan Chips for Tablet */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 block">
            Sample Factory Tags (Click to Test Scan):
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1">
            {items.slice(0, 8).map((item) => (
              <button
                key={item.id}
                onClick={() => handleQuickChipClick(item)}
                className="px-2.5 py-1 rounded bg-[#F2F2EB] hover:bg-neutral-200 text-[#1D1D1B] border border-black/20 text-[11px] font-mono font-bold transition cursor-pointer"
              >
                {item.code}
              </button>
            ))}
          </div>
        </div>

        {/* Scanned Item Result Card */}
        {scannedItem ? (
          <div className="p-4 bg-[#F9F9F4] border-2 border-black shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-black text-white font-mono">
                  {scannedItem.code}
                </span>
                <h4 className="text-base font-black uppercase text-[#1D1D1B] mt-1">{scannedItem.name}</h4>
                <p className="text-xs text-neutral-500 font-mono font-bold">{scannedItem.storageLocation}</p>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400 block">Current Stock</span>
                <span className="text-xl font-black text-[#1D1D1B] font-mono">
                  {scannedItem.currentStock} {scannedItem.unit}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-white p-2.5 border-2 border-black/10 font-bold">
              <div>
                <span className="text-neutral-400 text-[10px] uppercase block">Certified Standard</span>
                <span className="text-[#345333] font-black">{scannedItem.organicCertification}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[10px] uppercase block">Unit Cost</span>
                <span className="text-black font-mono">฿{scannedItem.costPerUnit} / {scannedItem.unit}</span>
              </div>
            </div>

            {/* Quick Action Navigation Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {scannedItem.category === 'raw_material' && (
                <>
                  <button
                    onClick={() => {
                      onNavigateToTab('receive', scannedItem.id);
                      onClose();
                    }}
                    className="py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1.5 cursor-pointer shadow"
                  >
                    <Wheat className="w-3.5 h-3.5" />
                    <span>+ Receive Agri</span>
                  </button>
                  <button
                    onClick={() => {
                      onNavigateToTab('milling');
                      onClose();
                    }}
                    className="py-2.5 bg-[#F2F2EB] hover:bg-neutral-200 border-2 border-black text-[#1D1D1B] text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>To Milling Silo</span>
                  </button>
                </>
              )}

              {scannedItem.category === 'processed_intermediate' && (
                <button
                  onClick={() => {
                    onNavigateToTab('production');
                    onClose();
                  }}
                  className="py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1.5 col-span-2 cursor-pointer shadow"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>Execute Pasta BOM Line</span>
                </button>
              )}

              {scannedItem.category === 'finished_good' && (
                <button
                  onClick={() => {
                    onNavigateToTab('sales');
                    onClose();
                  }}
                  className="py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1.5 col-span-2 cursor-pointer shadow"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Dispatch Sales Out</span>
                </button>
              )}

              {scannedItem.category === 'packaging' && (
                <button
                  onClick={() => {
                    onNavigateToTab('receive', scannedItem.id);
                    onClose();
                  }}
                  className="py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-1.5 col-span-2 cursor-pointer shadow"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Restock Packaging Lot</span>
                </button>
              )}
            </div>
          </div>
        ) : scanQuery.trim() !== '' ? (
          <div className="p-4 bg-[#FFEBEE] border-2 border-[#FF5252] text-center text-[#FF5252] text-xs font-bold">
            <AlertTriangle className="w-8 h-8 mx-auto mb-1" />
            <p className="uppercase">No SKU Tag matching "{scanQuery}" found in silo database</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};
