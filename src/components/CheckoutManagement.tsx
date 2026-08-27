import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Item, CheckoutRequest } from '../types';
import {
  ClipboardCheck,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Search,
  Calendar,
  MapPin,
  FileText,
  User,
  ArrowRight,
  Sparkles,
  Tag,
  Boxes,
  HelpCircle
} from 'lucide-react';

export const CheckoutManagement: React.FC = () => {
  const {
    items,
    requests,
    currentUser,
    createCheckoutRequest,
    approveRequest,
    rejectRequest,
    checkUserHasOverdue,
    setSelectedItemForModal,
    setActiveTab,
  } = useApp();

  const [subTab, setSubTab] = useState<'NEW_REQUEST' | 'APPROVAL_QUEUE' | 'ALL_REQUESTS'>('NEW_REQUEST');

  // Form State
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [purpose, setPurpose] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [requiresReturn, setRequiresReturn] = useState<boolean>(true);
  const [dueDate, setDueDate] = useState<string>('');
  const [formFeedback, setFormFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Approval Modal State
  const [rejectingRequestId, setRejectingRequestId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [approvalNote, setApprovalNote] = useState<string>('');

  // Overdue check for current user
  const userOverdue = checkUserHasOverdue(currentUser.id);

  // Available items for selection
  const availableItems = items.filter((i) => i.currentStatus === 'AVAILABLE');
  const selectedItem = items.find((i) => i.id === selectedItemId);

  // Auto-set requiresReturn based on category (sample can be exempt)
  const handleItemSelect = (itemId: string) => {
    setSelectedItemId(itemId);
    const itm = items.find((i) => i.id === itemId);
    if (itm) {
      if (itm.category === 'SAMPLE_CONSUMABLE') {
        setRequiresReturn(false);
        setDueDate('');
      } else {
        setRequiresReturn(true);
        // Default due date: +7 days from now
        const d = new Date();
        d.setDate(d.getDate() + 7);
        setDueDate(d.toISOString().slice(0, 10));
      }
    }
  };

  // Submit Request
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || !purpose || !destination) {
      setFormFeedback({ success: false, message: '모든 필수 항목을 입력해주세요.' });
      return;
    }

    const res = createCheckoutRequest({
      itemId: selectedItemId,
      purpose,
      destination,
      requiresReturn,
      dueDate: requiresReturn ? dueDate : null,
    });

    setFormFeedback(res);

    if (res.success) {
      // Reset form
      setSelectedItemId('');
      setPurpose('');
      setDestination('');
      setDueDate('');
      setTimeout(() => {
        setSubTab('ALL_REQUESTS');
      }, 1500);
    }
  };

  // Approvals Filter
  const pendingRequests = requests.filter((r) => r.status === 'PENDING_APPROVAL');

  return (
    <div className="space-y-6">
      {/* Header & Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest">
              CHECKOUT_GATE
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black font-display flex items-center gap-2">
              <ClipboardCheck className="w-6 h-6 text-black" />
              반출 신청 및 결재 워크플로우
            </h2>
          </div>
          <p className="text-xs font-mono font-bold text-neutral-600 uppercase mt-1">
            ASSET LOOKUP · DUE DATE SPEC · TEAM LEADER APPROVAL · LOCKOUT ENFORCEMENT
          </p>
        </div>

        {/* Subtabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSubTab('NEW_REQUEST')}
            className={`px-4 py-2 text-xs font-black uppercase border-2 transition-all ${
              subTab === 'NEW_REQUEST'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-neutral-100 text-black border-black'
            }`}
          >
            신규 반출 신청
          </button>
          <button
            onClick={() => setSubTab('APPROVAL_QUEUE')}
            className={`px-4 py-2 text-xs font-black uppercase border-2 transition-all flex items-center gap-2 ${
              subTab === 'APPROVAL_QUEUE'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-neutral-100 text-black border-black'
            }`}
          >
            <span>팀장 승인 결재</span>
            {pendingRequests.length > 0 && (
              <span className="px-1.5 py-0.2 bg-yellow-400 text-black border border-black font-mono font-black text-[10px]">
                {pendingRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setSubTab('ALL_REQUESTS')}
            className={`px-4 py-2 text-xs font-black uppercase border-2 transition-all ${
              subTab === 'ALL_REQUESTS'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-neutral-100 text-black border-black'
            }`}
          >
            전체 반출 현황 ({requests.length})
          </button>
        </div>
      </div>

      {/* Subtab 1: NEW CHECKOUT REQUEST */}
      {subTab === 'NEW_REQUEST' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-4">
            {/* PRD 4.3 STRICT PENALTY LOCKOUT BANNER */}
            {userOverdue.hasOverdue && (
              <div className="p-5 bg-rose-600 text-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-black text-white border border-white flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase font-display tracking-tight text-white">
                      신규 반출 신청 원천 차단 (기한 초과 미반납 {userOverdue.count}건 보유)
                    </h3>
                    <p className="text-xs font-mono font-medium text-rose-100 mt-1 leading-relaxed">
                      사내 보안 및 자산 관리 규정(PRD 4.3)에 따라, <strong>반입 기한이 초과된 미반납 건이 존재하는 사용자는 해당 건이 정상 반입 또는 관리자 종결 처리될 때까지 신규 반출 신청이 원천 차단</strong>됩니다.
                    </p>
                  </div>
                </div>

                <div className="bg-black text-white p-3 border border-white text-xs font-mono space-y-1">
                  <span className="font-black text-yellow-400 uppercase">[OVERDUE_ASSETS_LIST]:</span>
                  {userOverdue.overdueRequests.map((ov) => (
                    <div key={ov.id} className="flex justify-between items-center text-[11px] text-neutral-200">
                      <span>• [{ov.item.assetCode}] {ov.item.name}</span>
                      <span className="font-black text-rose-400">반입기한: {ov.dueDate} (초과)</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => setActiveTab('overdue_management')}
                    className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-colors"
                  >
                    미반납 현황 확인 및 처리
                  </button>
                </div>
              </div>
            )}

            {/* Form Box */}
            <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-5">
              <div className="flex items-center justify-between pb-4 border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-black" />
                  <h3 className="text-base font-black uppercase font-display tracking-tight text-black">반출 신청서 작성 (REQUEST_FORM)</h3>
                </div>
                <div className="text-xs font-mono font-bold text-black flex items-center gap-1.5 bg-yellow-400 px-2 py-1 border border-black">
                  <User className="w-3.5 h-3.5 text-black" />
                  신청자: {currentUser.name} ({currentUser.department})
                </div>
              </div>

              {formFeedback && (
                <div className={`p-4 text-xs flex items-center gap-2 font-mono font-black uppercase border-2 border-black ${
                  formFeedback.success ? 'bg-emerald-400 text-black' : 'bg-rose-500 text-white'
                }`}>
                  {formFeedback.success ? <CheckCircle2 className="w-4 h-4 text-black" /> : <AlertTriangle className="w-4 h-4 text-white" />}
                  <span>{formFeedback.message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 1. Item Selection */}
                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1.5">
                    반출 대상 품목 선택 * (보관중인 자산 목록)
                  </label>
                  <select
                    value={selectedItemId}
                    onChange={(e) => handleItemSelect(e.target.value)}
                    disabled={userOverdue.hasOverdue}
                    required
                    className="w-full text-xs bg-white border-2 border-black px-3.5 py-2.5 font-medium disabled:bg-neutral-200 disabled:text-neutral-500 focus:outline-hidden"
                  >
                    <option value="">-- 반출할 시약 / 전자기기 / 자산 선택 --</option>
                    {availableItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        [{item.category === 'REAGENT' ? '시약' : item.category === 'ELECTRONICS' ? '전자기기' : item.category === 'ASSET' ? '자산' : '샘플'}] [{item.assetCode}] {item.name} - 위치: {item.location} (재고: {item.quantity}{item.unit})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Destination */}
                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1.5">
                    반출 목적지 / 설치 장소 (DESTINATION) *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-black absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="예: 한국산업기술시험원(KTL) 구로시험소 3시험실, 대구 테크노폴리스 고객사 현장"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      disabled={userOverdue.hasOverdue}
                      required
                      className="w-full pl-9 pr-3 py-2 text-xs border-2 border-black bg-white font-medium disabled:bg-neutral-200 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* 3. Purpose */}
                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1.5">
                    상세 반출 목적 및 사용 계획 (PURPOSE_STATEMENT) *
                  </label>
                  <textarea
                    rows={3}
                    placeholder="반출 사유 및 시험/운용 계획을 구체적으로 기재해주세요."
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    disabled={userOverdue.hasOverdue}
                    required
                    className="w-full p-3 text-xs border-2 border-black bg-white font-medium disabled:bg-neutral-200 resize-none focus:outline-hidden"
                  />
                </div>

                {/* 4. Return Policy & Due Date (PRD 4.2 Requirement) */}
                <div className="p-4 bg-neutral-100 border-2 border-black space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requiresReturn}
                        onChange={(e) => setRequiresReturn(e.target.checked)}
                        disabled={userOverdue.hasOverdue}
                        className="w-4 h-4 border-2 border-black accent-black"
                      />
                      <span className="text-xs font-black uppercase text-black">
                        반입 예정 여부 (재반입 필수 품목)
                      </span>
                    </label>

                    {!requiresReturn && (
                      <span className="text-[11px] text-black font-mono font-black uppercase bg-yellow-400 px-2 py-0.5 border border-black">
                        일회성 소모 / 반입 면제
                      </span>
                    )}
                  </div>

                  {requiresReturn ? (
                    <div>
                      <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                        반입 예정일 (DUE_DATE) * <span className="text-rose-600 font-bold">(필수 입력)</span>
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-black absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          disabled={userOverdue.hasOverdue}
                          required
                          min={new Date().toISOString().slice(0, 10)}
                          className="w-full pl-9 pr-3 py-2 text-xs border-2 border-black bg-white font-mono font-bold disabled:bg-neutral-200 focus:outline-hidden"
                        />
                      </div>
                      <p className="text-[11px] font-mono text-neutral-600 mt-1">
                        * 해당 기한 초과 시 미반납 상태로 자동 전환되며, 신규 반출 신청이 원천 락아웃됩니다.
                      </p>
                    </div>
                  ) : (
                    <div className="text-[11px] text-black font-mono bg-white p-3 border-2 border-black">
                      <strong>[INFO]</strong> 바코드 미부착 샘플 및 1회성 소모 시약의 경우, 승인 후 인포데스크 출고 확인 시 즉시 '일회성 소모/종결' 처리됩니다 (PRD 4.2).
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={userOverdue.hasOverdue}
                    className="w-full py-3 bg-black hover:bg-neutral-800 disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed text-white text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4 text-yellow-400" />
                    {userOverdue.hasOverdue ? '미반납 건으로 인해 신청이 차단되었습니다' : '반출 신청서 제출 (팀장 결재 요청)'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Info Box */}
          <div className="space-y-4">
            {/* Selected Item Summary Card */}
            {selectedItem ? (
              <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3">
                <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                  <span className="text-xs font-mono font-black uppercase text-black">선택된 자산 정보</span>
                  <span className="text-[10px] font-mono font-black text-black bg-yellow-400 px-2 py-0.5 border border-black">
                    {selectedItem.assetCode}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-black uppercase text-black text-sm">{selectedItem.name}</div>
                  <div className="text-neutral-700 font-mono">규격: {selectedItem.spec}</div>
                  <div className="text-neutral-700">보관: <strong className="text-black">{selectedItem.location}</strong></div>
                  <div className="text-neutral-700">
                    바코드: <strong className="font-mono text-black">{selectedItem.barcode || '미부착(샘플)'}</strong>
                  </div>

                  {selectedItem.reagentMeta && (
                    <div className="p-3 bg-neutral-100 border-2 border-black text-[11px] space-y-1 font-mono">
                      <div className="font-black uppercase text-black">위험물/시약 주의사항</div>
                      <div>MSDS: <span className="font-bold">{selectedItem.reagentMeta.msdsGrade}</span></div>
                      <div>보관: <span className="font-bold">{selectedItem.reagentMeta.storageTemp}</span></div>
                    </div>
                  )}

                  {selectedItem.electronicsMeta && (
                    <div className="p-3 bg-neutral-100 border-2 border-black text-[11px] space-y-1 font-mono">
                      <div className="font-black uppercase text-black">전자기기 보안정보</div>
                      <div>S/N: <span className="font-bold">{selectedItem.electronicsMeta.serialNumber}</span></div>
                      <div>보안SW: DLP Agent 검증완료</div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-neutral-100 border-2 border-dashed border-black p-6 text-center text-xs font-mono font-bold uppercase text-neutral-500">
                왼쪽에서 반출할 품목을 선택하면 상세 정보 및 규정이 표시됩니다.
              </div>
            )}

            {/* Standard Flow Guide */}
            <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3 text-xs">
              <h4 className="font-black uppercase font-display tracking-tight text-black flex items-center gap-1.5 border-b-2 border-black pb-2">
                <HelpCircle className="w-4 h-4 text-black" />
                사내 반출입 표준 절차 (STANDARD_FLOW)
              </h4>
              <ol className="space-y-2 text-black font-mono text-[11px] leading-relaxed list-decimal list-inside">
                <li><strong>반출 신청</strong>: 자산 검색 및 반입 기한 입력 후 제출</li>
                <li><strong>팀장 결재</strong>: 소속 부서 팀장의 사전 승인 완료</li>
                <li><strong>인포데스크 스캔</strong>: 실물 바코드 스캔 후 반출 확정</li>
                <li><strong>재반입 검수</strong>: 기한 내 인포데스크 바코드 스캔 입고</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: APPROVAL QUEUE (Team Leader) */}
      {subTab === 'APPROVAL_QUEUE' && (
        <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden space-y-4 p-5">
          <div className="flex items-center justify-between pb-3 border-b-2 border-black">
            <div>
              <h3 className="text-base font-black uppercase font-display tracking-tight text-black">팀장 승인 결재 대기 목록 (APPROVAL_QUEUE)</h3>
              <p className="text-xs font-mono font-bold text-neutral-600 uppercase">
                CURRENT_USER: {currentUser.name} ({currentUser.roleTitle})
              </p>
            </div>
            <span className="px-3 py-1 bg-yellow-400 text-black border-2 border-black text-xs font-mono font-black uppercase">
              승인 대기 {pendingRequests.length}건
            </span>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 font-mono font-bold uppercase text-xs">
              현재 결재 대기 중인 반출 신청이 없습니다.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 border-2 border-black bg-neutral-50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-black">{req.requestNumber}</span>
                      <span className="px-2 py-0.5 font-mono text-[10px] font-black uppercase bg-yellow-400 text-black border border-black">
                        결재 대기
                      </span>
                      <span className="text-black font-bold">|</span>
                      <span className="text-black font-bold">{req.requesterName} ({req.requesterDept})</span>
                    </div>

                    <div className="text-sm font-black uppercase text-black">
                      [{req.item.assetCode}] {req.item.name}
                    </div>

                    <div className="text-neutral-700">
                      <span className="font-bold text-black">반출 목적:</span> {req.purpose}
                    </div>
                    <div className="text-neutral-700">
                      <span className="font-bold text-black">목적지:</span> {req.destination} · <span className="font-bold text-black">반입 예정일:</span> <strong className="text-black font-mono bg-yellow-400 px-1 border border-black">{req.dueDate || '반입면제(소모)'}</strong>
                    </div>
                  </div>

                  {/* Approve / Reject Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setRejectingRequestId(req.id)}
                      className="px-4 py-2 bg-white hover:bg-neutral-100 text-rose-700 border-2 border-black text-xs font-black uppercase transition-colors flex items-center gap-1"
                    >
                      <XCircle className="w-4 h-4" />
                      반려
                    </button>
                    <button
                      onClick={() => approveRequest(req.id)}
                      className="px-5 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      승인 완료
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtab 3: ALL REQUESTS LIST */}
      {subTab === 'ALL_REQUESTS' && (
        <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-200 text-black font-mono font-black border-b-2 border-black uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">신청번호</th>
                  <th className="py-3 px-4">자산번호 / 품목명</th>
                  <th className="py-3 px-4">신청자</th>
                  <th className="py-3 px-4">목적지 / 사유</th>
                  <th className="py-3 px-4">반출일 / 반입예정일</th>
                  <th className="py-3 px-4">상태</th>
                  <th className="py-3 px-4 text-right">상세</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-neutral-200">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-black text-black">
                      {req.requestNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-black uppercase text-black">{req.item.name}</div>
                      <div className="text-[10px] font-mono font-bold text-neutral-600">{req.item.assetCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-black">{req.requesterName}</div>
                      <div className="text-[10px] font-mono text-neutral-500">{req.requesterDept}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-black font-bold truncate">{req.destination}</div>
                      <div className="text-[11px] text-neutral-600 truncate">{req.purpose}</div>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <div className="text-black">반출: {req.outDate || '반출대기'}</div>
                      <div className="text-black">
                        예정: <strong className={req.status === 'OVERDUE' ? 'text-rose-600 font-black' : 'text-black'}>{req.dueDate || '소모/면제'}</strong>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-black uppercase border border-black ${
                        req.status === 'OVERDUE' ? 'bg-rose-600 text-white animate-pulse' :
                        req.status === 'CHECKED_OUT' ? 'bg-black text-white' :
                        req.status === 'APPROVED' ? 'bg-emerald-500 text-white' :
                        req.status === 'PENDING_APPROVAL' ? 'bg-yellow-400 text-black' :
                        req.status === 'RETURNED' ? 'bg-neutral-200 text-black' :
                        'bg-purple-600 text-white'
                      }`}>
                        {req.status === 'PENDING_APPROVAL' ? '승인대기' :
                         req.status === 'APPROVED' ? '승인완료(반출대기)' :
                         req.status === 'REJECTED' ? '반려' :
                         req.status === 'CHECKED_OUT' ? '반출중' :
                         req.status === 'RETURNED' ? '반입완료' :
                         req.status === 'OVERDUE' ? '기한초과' :
                         req.status === 'CONSUMED' ? '소모종결' : '강제종결'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedItemForModal(req.item)}
                        className="p-1.5 text-black hover:bg-neutral-200 border border-black transition-colors"
                        title="바코드 라벨"
                      >
                        <Tag className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingRequestId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-black uppercase font-display tracking-tight text-black flex items-center gap-2 border-b-2 border-black pb-3">
              <XCircle className="w-5 h-5 text-rose-600" />
              반출 신청 반려 사유 입력 (REJECT_REQUEST)
            </h3>
            <p className="text-xs font-mono text-neutral-600">
              신청자에게 통보될 반려 사유를 명확히 작성해주세요.
            </p>
            <textarea
              rows={3}
              placeholder="예: 시험 목적 불분명, 대체 공용 장비 사용 권장, 안전 위험물 취급자 교육 미수료 등"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full text-xs p-3 border-2 border-black bg-white focus:outline-hidden font-medium"
            />
            <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
              <button
                onClick={() => {
                  setRejectingRequestId(null);
                  setRejectionReason('');
                }}
                className="px-4 py-2 text-xs font-black uppercase text-black bg-white hover:bg-neutral-100 border-2 border-black"
              >
                취소
              </button>
              <button
                onClick={() => {
                  if (!rejectionReason.trim()) {
                    alert('반려 사유를 입력해주세요.');
                    return;
                  }
                  rejectRequest(rejectingRequestId, rejectionReason);
                  setRejectingRequestId(null);
                  setRejectionReason('');
                }}
                className="px-4 py-2 text-xs font-black uppercase text-white bg-rose-600 hover:bg-rose-700 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                반려 처리
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
