import React from 'react';
import { Item, CheckoutRequest } from '../types';
import { X, Printer, QrCode, AlertTriangle, ShieldCheck, Tag } from 'lucide-react';

interface BarcodeModalProps {
  item: Item | null;
  request?: CheckoutRequest | null;
  onClose: () => void;
}

export const BarcodeModal: React.FC<BarcodeModalProps> = ({ item, request, onClose }) => {
  if (!item) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in duration-200">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-black text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-yellow-400" />
            <h3 className="font-black uppercase font-display tracking-tight text-lg">자산 관리 바코드 라벨 (BARCODE_LABEL_PRINT)</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-neutral-800 transition-colors p-1 border border-transparent hover:border-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content / Printable Area */}
        <div className="p-6 space-y-6">
          {/* Printable Label Card */}
          <div 
            id="printable-barcode-label"
            className="border-2 border-black p-5 bg-neutral-100 text-black space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="flex justify-between items-start border-b-2 border-black pb-3">
              <div>
                <span className="text-[10px] font-mono font-black tracking-widest text-neutral-600 uppercase">
                  IN-HOUSE ASSET MANAGEMENT
                </span>
                <h4 className="text-base font-black uppercase text-black font-display line-clamp-1">{item.name}</h4>
                <p className="text-xs font-mono text-black font-bold mt-0.5">{item.assetCode}</p>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-0.5 text-xs font-mono font-black uppercase border border-black ${
                  item.category === 'REAGENT' ? 'bg-yellow-400 text-black' :
                  item.category === 'ELECTRONICS' ? 'bg-white text-black' :
                  item.category === 'ASSET' ? 'bg-black text-white' :
                  'bg-rose-500 text-white'
                }`}>
                  {item.category === 'REAGENT' ? '🧪 시약' :
                   item.category === 'ELECTRONICS' ? '💻 전자기기' :
                   item.category === 'ASSET' ? '🔬 연구자산' : '📦 샘플/소모품'}
                </span>
              </div>
            </div>

            {/* Barcode Graphic */}
            <div className="bg-white p-4 border-2 border-black text-center space-y-2">
              {item.hasBarcode && item.barcode ? (
                <>
                  {/* CSS Simulated Barcode Lines */}
                  <div className="flex justify-center items-end h-16 gap-[2px] px-4 overflow-hidden">
                    {[3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 3, 2, 1, 3, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 1, 4, 2, 1, 3].map((w, i) => (
                      <div
                        key={i}
                        className={`bg-black h-full`}
                        style={{ width: `${w * 2}px` }}
                      />
                    ))}
                  </div>
                  <p className="font-mono text-sm tracking-widest font-black text-black">
                    *{item.barcode}*
                  </p>
                </>
              ) : (
                <div className="py-3 text-center">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-black uppercase text-black bg-yellow-400 px-3 py-1.5 border border-black">
                    <AlertTriangle className="w-4 h-4 text-black" />
                    바코드 미부착 샘플 품목 (인포데스크 수기 관리)
                  </span>
                  <p className="text-xs text-neutral-600 mt-1 font-mono">식별코드: {item.assetCode}</p>
                </div>
              )}
            </div>

            {/* Key Metadata Table */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 border-2 border-black font-mono">
              <div>
                <span className="text-neutral-500 font-bold uppercase">보관 위치:</span>{' '}
                <span className="font-black text-black">{item.location}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold uppercase">규격/수량:</span>{' '}
                <span className="font-black text-black">{item.spec} ({item.quantity}{item.unit})</span>
              </div>
              {item.reagentMeta && (
                <>
                  <div>
                    <span className="text-neutral-500 font-bold uppercase">MSDS 등급:</span>{' '}
                    <span className="font-black text-rose-600">{item.reagentMeta.msdsGrade || '일반'}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 font-bold uppercase">보관온도:</span>{' '}
                    <span className="font-black text-black">{item.reagentMeta.storageTemp || '상온'}</span>
                  </div>
                </>
              )}
              {item.electronicsMeta && (
                <>
                  <div>
                    <span className="text-neutral-500 font-bold uppercase">S/N:</span>{' '}
                    <span className="font-mono font-black text-black">{item.electronicsMeta.serialNumber || '-'}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 font-bold uppercase">보안SW:</span>{' '}
                    <span className="font-black text-black bg-yellow-400 px-1 border border-black">설치완료 (DLP)</span>
                  </div>
                </>
              )}
            </div>

            {request && (
              <div className="bg-yellow-400 border-2 border-black p-2.5 text-xs text-black font-mono">
                <div className="font-black flex items-center justify-between">
                  <span>반출 번호: {request.requestNumber}</span>
                  <span>신청자: {request.requesterName}</span>
                </div>
                <div className="mt-1 text-black font-bold">
                  반입 예정일: <strong className="underline">{request.dueDate || '반입면제(일회성 소모)'}</strong>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end pt-2 border-t-2 border-black">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-black uppercase text-black bg-white hover:bg-neutral-100 border-2 border-black transition-colors"
            >
              닫기
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-black uppercase text-white bg-black hover:bg-neutral-800 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              라벨 인쇄하기 (PRINT_TAG)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
