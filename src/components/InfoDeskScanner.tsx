import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  QrCode,
  Scan,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Flame,
  Laptop,
  Boxes,
  Camera,
  Keyboard,
  Sparkles,
  Tag,
  Clock,
  PackageCheck
} from 'lucide-react';

export const InfoDeskScanner: React.FC = () => {
  const {
    items,
    requests,
    scanConfirmCheckout,
    scanConfirmReturn,
    consumeSampleDirectly,
    currentUser,
    setSelectedItemForModal,
  } = useApp();

  const [scanMode, setScanMode] = useState<'CHECKOUT' | 'CHECKIN'>('CHECKOUT');
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [isScanningActive, setIsScanningActive] = useState<boolean>(true);
  const [lastScanResult, setLastScanResult] = useState<{
    success: boolean;
    message: string;
    item?: any;
    request?: any;
  } | null>(null);

  // Play synthetic Web Audio API beep
  const playBeep = (isSuccess: boolean) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = isSuccess ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(isSuccess ? 880 : 220, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + (isSuccess ? 0.15 : 0.3));
    } catch (e) {
      // Audio not permitted/supported
    }
  };

  const handleScanSubmit = (codeToScan?: string) => {
    const targetCode = (codeToScan || barcodeInput).trim();
    if (!targetCode) return;

    let result;
    if (scanMode === 'CHECKOUT') {
      result = scanConfirmCheckout(targetCode);
    } else {
      result = scanConfirmReturn(targetCode);
    }

    playBeep(result.success);
    setLastScanResult({
      success: result.success,
      message: result.message,
      request: result.request,
    });
    setBarcodeInput('');
  };

  // Ready for Outbound (Approved items)
  const approvedRequests = requests.filter((r) => r.status === 'APPROVED');
  // Currently Outbound / Overdue (Waiting for Return)
  const activeCheckedOutRequests = requests.filter((r) => r.status === 'CHECKED_OUT' || r.status === 'OVERDUE');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest">
              HARDWARE_SCANNER
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black font-display flex items-center gap-2">
              <QrCode className="w-6 h-6 text-black" />
              인포데스크 바코드 스캐너 & 실물 반출입 데스크
            </h2>
          </div>
          <p className="text-xs font-mono font-bold text-neutral-600 uppercase mt-1">
            PHYSICAL BARCODE SCANNER · INSTANT CHECKOUT · RETURN VERIFICATION TERMINAL
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setScanMode('CHECKOUT');
              setLastScanResult(null);
            }}
            className={`px-4 py-2 text-xs font-black uppercase border-2 transition-all flex items-center gap-1.5 ${
              scanMode === 'CHECKOUT'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-neutral-100 text-black border-black'
            }`}
          >
            <ArrowUpRight className="w-4 h-4 text-yellow-400" />
            <span>반출 확정 모드 (CHECK_OUT)</span>
            {approvedRequests.length > 0 && (
              <span className="px-1.5 py-0.2 bg-yellow-400 text-black border border-black font-mono font-black text-[10px]">
                {approvedRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setScanMode('CHECKIN');
              setLastScanResult(null);
            }}
            className={`px-4 py-2 text-xs font-black uppercase border-2 transition-all flex items-center gap-1.5 ${
              scanMode === 'CHECKIN'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-neutral-100 text-black border-black'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            <span>반입 완료 모드 (CHECK_IN)</span>
            {activeCheckedOutRequests.length > 0 && (
              <span className="px-1.5 py-0.2 bg-yellow-400 text-black border border-black font-mono font-black text-[10px]">
                {activeCheckedOutRequests.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Scanner Terminal */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-black text-white border-2 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-5">
            {/* Viewfinder simulation */}
            <div className="relative aspect-video sm:aspect-2/1 bg-neutral-950 border-2 border-white overflow-hidden flex flex-col items-center justify-center p-6 text-center">
              {/* Laser Scanline */}
              <div className="absolute inset-x-0 h-0.5 bg-yellow-400 shadow-[0_0_12px_#facc15] animate-bounce" />

              {/* Corner targeting brackets */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-yellow-400" />
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-yellow-400" />
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-yellow-400" />
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-yellow-400" />

              <div className="space-y-2 z-10">
                <div className="w-12 h-12 bg-neutral-900 border-2 border-yellow-400 flex items-center justify-center mx-auto text-yellow-400">
                  <Scan className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-sm font-black uppercase font-display tracking-tight text-white">
                  {scanMode === 'CHECKOUT' ? '반출 자산 바코드 스캔 대기 (READY_TO_CHECKOUT)' : '반입 자산 바코드 스캔 대기 (READY_TO_CHECKIN)'}
                </h4>
                <p className="text-xs font-mono text-neutral-400 max-w-xs">
                  물품 바코드 라벨을 스캐너에 비추거나 아래 입력창에 바코드 번호를 직접 입력하세요.
                </p>
              </div>

              {/* Status pill in camera view */}
              <div className="absolute bottom-3 left-3 bg-black text-[10px] px-2.5 py-1 border border-white text-neutral-200 font-mono font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                TERMINAL_ONLINE · HARDWARE_READY
              </div>
            </div>

            {/* Input & Barcode Gun Trigger Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleScanSubmit();
              }}
              className="space-y-3"
            >
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Keyboard className="w-4 h-4 text-yellow-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="바코드 번호 (e.g. BC88090010042) 또는 자산번호 (e.g. REA-2026-0042)"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    autoFocus
                    className="w-full pl-9 pr-3 py-2.5 text-xs font-mono bg-neutral-900 border-2 border-white text-white focus:outline-hidden focus:border-yellow-400"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-black uppercase text-black bg-yellow-400 hover:bg-yellow-300 border-2 border-white shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] transition-all flex items-center gap-1.5 shrink-0"
                >
                  <Scan className="w-4 h-4" />
                  {scanMode === 'CHECKOUT' ? '반출 확정' : '반입 확정'}
                </button>
              </div>
            </form>

            {/* Scan Feedback Result Alert */}
            {lastScanResult && (
              <div
                className={`p-4 border-2 text-xs animate-in zoom-in-95 duration-150 flex items-start gap-3 ${
                  lastScanResult.success
                    ? 'bg-emerald-500 text-black border-white shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]'
                    : 'bg-rose-600 text-white border-white shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]'
                }`}
              >
                {lastScanResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-black shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-yellow-300 shrink-0 mt-0.5" />
                )}
                <div>
                  <h5 className="font-black uppercase font-display tracking-tight text-sm">
                    {lastScanResult.success ? '스캔 처리 성공 (SCAN_SUCCESS)' : '스캔 처리 오류 / 거부 (SCAN_FAILED)'}
                  </h5>
                  <p className="mt-0.5 font-mono text-[11px] leading-relaxed">{lastScanResult.message}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick-Scan Test Queues (For instantaneous testing) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-black" />
                <h3 className="text-xs font-black uppercase font-display tracking-wider text-black">
                  {scanMode === 'CHECKOUT' ? '반출 대기 목록 (1-클릭 스캔 테스트)' : '반출중 목록 (1-클릭 반입 테스트)'}
                </h3>
              </div>
              <span className="text-[10px] bg-yellow-400 text-black font-mono font-black px-1.5 py-0.5 border border-black">
                FAST_TEST
              </span>
            </div>

            {scanMode === 'CHECKOUT' ? (
              approvedRequests.length === 0 ? (
                <div className="py-8 text-center text-neutral-500 font-mono font-bold uppercase text-xs">
                  현재 사전 승인 완료된 반출 대기 물품이 없습니다.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {approvedRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3 bg-neutral-50 border-2 border-black transition-all text-xs space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-black uppercase text-black">{req.item.name}</div>
                          <div className="font-mono text-[10px] text-neutral-600 font-bold">
                            {req.item.assetCode} · 바코드: {req.item.barcode || '미부착(샘플)'}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-400 text-black border border-black font-mono font-black text-[9px] uppercase">
                          승인완료
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-neutral-700 flex justify-between items-center">
                        <span>신청자: <strong className="text-black">{req.requesterName}</strong></span>
                        <span>예정일: {req.dueDate || '소모종결'}</span>
                      </div>

                      <button
                        onClick={() => handleScanSubmit(req.item.barcode || req.item.assetCode)}
                        className="w-full py-2 bg-black hover:bg-neutral-800 text-white text-[11px] font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Scan className="w-3.5 h-3.5 text-yellow-400" />
                        실물 바코드 스캔 및 반출 확정
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : (
              activeCheckedOutRequests.length === 0 ? (
                <div className="py-8 text-center text-neutral-500 font-mono font-bold uppercase text-xs">
                  현재 외부 반출 중인 물품이 없습니다.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeCheckedOutRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3 bg-neutral-50 border-2 border-black transition-all text-xs space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-black uppercase text-black">{req.item.name}</div>
                          <div className="font-mono text-[10px] text-neutral-600 font-bold">
                            {req.item.assetCode} · 바코드: {req.item.barcode || '미부착'}
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 font-mono font-black text-[9px] uppercase border border-black ${
                          req.status === 'OVERDUE' ? 'bg-rose-600 text-white' : 'bg-black text-white'
                        }`}>
                          {req.status === 'OVERDUE' ? '기한초과' : '반출중'}
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-neutral-700 flex justify-between items-center">
                        <span>대여자: <strong className="text-black">{req.requesterName}</strong></span>
                        <span className={req.status === 'OVERDUE' ? 'text-rose-600 font-black' : ''}>
                          기한: {req.dueDate}
                        </span>
                      </div>

                      <button
                        onClick={() => handleScanSubmit(req.item.barcode || req.item.assetCode)}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        실물 바코드 스캔 및 반입(입고) 완료
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
