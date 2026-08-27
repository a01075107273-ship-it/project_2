import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckoutRequest } from '../types';
import {
  AlertOctagon,
  Mail,
  Send,
  ShieldAlert,
  Clock,
  UserX,
  CheckCircle2,
  FileQuestion,
  Lock,
  Tag,
  AlertTriangle,
  History,
  X
} from 'lucide-react';
import { MailModal } from './MailModal';

export const OverdueManagement: React.FC = () => {
  const { requests, handleOverdueAction, currentUser, setSelectedItemForModal } = useApp();

  const [selectedRequestForMail, setSelectedRequestForMail] = useState<CheckoutRequest | null>(null);
  const [actionTargetRequest, setActionTargetRequest] = useState<{
    request: CheckoutRequest;
    type: 'FORCE_CLOSE' | 'MARK_LOST';
  } | null>(null);
  const [actionNote, setActionNote] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | '1_3' | '4_7' | '8_PLUS'>('ALL');

  // Filter overdue requests
  const overdueRequests = requests.filter((r) => r.status === 'OVERDUE');

  // Calculate overdue days
  const getOverdueDays = (dueDateStr: string | null) => {
    if (!dueDateStr) return 0;
    const due = new Date(dueDateStr);
    const today = new Date();
    const diff = today.getTime() - due.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const filteredOverdue = overdueRequests.filter((r) => {
    const days = getOverdueDays(r.dueDate);
    if (severityFilter === '1_3') return days >= 1 && days <= 3;
    if (severityFilter === '4_7') return days >= 4 && days <= 7;
    if (severityFilter === '8_PLUS') return days >= 8;
    return true;
  });

  const handleActionConfirm = () => {
    if (!actionTargetRequest || !actionNote.trim()) {
      alert('처리 사유를 반드시 입력해주세요.');
      return;
    }
    handleOverdueAction(actionTargetRequest.request.id, actionTargetRequest.type, actionNote);
    setActionTargetRequest(null);
    setActionNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Policy Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-rose-600 text-white px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest border border-black">
              LOCKOUT_ENFORCER
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black font-display flex items-center gap-2">
              <AlertOctagon className="w-6 h-6 text-rose-600" />
              기한 초과(미반납) 자산 및 제재 관리
            </h2>
          </div>
          <p className="text-xs font-mono font-bold text-neutral-600 uppercase mt-1">
            OVERDUE ASSETS · SMTP REMINDER NOTIFICATIONS · FORCED CLOSE & LOSS REGISTRATION (PRD 4.3)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-yellow-400 text-black border-2 border-black text-xs font-mono font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-black" />
            미반납 총 {overdueRequests.length}건 제재 적용중
          </span>
        </div>
      </div>

      {/* Strict Lockout Policy Info Box */}
      <div className="bg-rose-600 text-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-black text-white border border-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase font-display tracking-tight text-white">
              사내 반출 신청 원천 차단 정책 (STRICT_LOCKOUT_POLICY) 가동중
            </h4>
            <p className="text-xs font-mono text-rose-100 mt-1 leading-relaxed">
              기한 초과 미반납 건이 존재하는 사용자는 인포데스크를 통한 정상 반입 또는 관리자 종결 처리가 완료되기 전까지 <strong>신규 반출 신청이 전면 금지</strong>됩니다. 상단 Role Switcher에서 '이엔지니어'를 선택하여 실제 제재 차단 화면을 체험해보실 수 있습니다.
            </p>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden space-y-4 p-5">
        {/* Table Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-600" />
            <h3 className="text-sm font-black uppercase font-display tracking-tight text-black">
              미반납 대상 목록 (총 {overdueRequests.length}건)
            </h3>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSeverityFilter('ALL')}
              className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors ${
                severityFilter === 'ALL' ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
              }`}
            >
              전체 ({overdueRequests.length})
            </button>
            <button
              onClick={() => setSeverityFilter('1_3')}
              className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors ${
                severityFilter === '1_3' ? 'bg-yellow-400 text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
              }`}
            >
              1~3일 초과
            </button>
            <button
              onClick={() => setSeverityFilter('4_7')}
              className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors ${
                severityFilter === '4_7' ? 'bg-rose-500 text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
              }`}
            >
              4~7일 초과
            </button>
            <button
              onClick={() => setSeverityFilter('8_PLUS')}
              className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors ${
                severityFilter === '8_PLUS' ? 'bg-rose-700 text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
              }`}
            >
              8일 이상 (심각)
            </button>
          </div>
        </div>

        {/* Table */}
        {filteredOverdue.length === 0 ? (
          <div className="py-12 text-center text-neutral-500 font-mono font-bold uppercase text-xs">
            해당 조건의 기한 초과 미반납 건이 없습니다.
          </div>
        ) : (
          <div className="overflow-x-auto border-2 border-black">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-200 text-black font-mono font-black border-b-2 border-black uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">초과 일수</th>
                  <th className="py-3 px-4">신청번호 / 자산정보</th>
                  <th className="py-3 px-4">미반납자 (소속팀)</th>
                  <th className="py-3 px-4">반출일 / 반입기한</th>
                  <th className="py-3 px-4">반출 사유 및 목적지</th>
                  <th className="py-3 px-4">독촉 발송 이력</th>
                  <th className="py-3 px-4 text-right">관리자 조치 (PRD 4.3)</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-neutral-200">
                {filteredOverdue.map((req) => {
                  const overdueDays = getOverdueDays(req.dueDate);

                  return (
                    <tr key={req.id} className="hover:bg-rose-50 transition-colors">
                      {/* Overdue Days Badge */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono font-black uppercase border border-black ${
                          overdueDays >= 8
                            ? 'bg-rose-600 text-white animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : overdueDays >= 4
                            ? 'bg-rose-500 text-white'
                            : 'bg-yellow-400 text-black'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {overdueDays}일 초과
                        </span>
                      </td>

                      {/* Asset Info */}
                      <td className="py-3 px-4">
                        <div className="font-black uppercase text-black">{req.item.name}</div>
                        <div className="text-[10px] font-mono text-neutral-600 flex items-center gap-1 mt-0.5">
                          <span className="font-bold">{req.item.assetCode}</span>
                          <span>·</span>
                          <span>{req.item.category}</span>
                        </div>
                      </td>

                      {/* Requester */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-black">{req.requesterName}</div>
                        <div className="text-[10px] font-mono text-neutral-500">{req.requesterDept}</div>
                        <div className="text-[10px] font-mono text-neutral-400">{req.requesterEmail}</div>
                      </td>

                      {/* Dates */}
                      <td className="py-3 px-4 font-mono">
                        <div className="text-neutral-500 text-[11px]">반출: {req.outDate || '-'}</div>
                        <div className="font-black text-rose-600">기한: {req.dueDate}</div>
                      </td>

                      {/* Destination / Purpose */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-bold text-black truncate">{req.destination}</div>
                        <div className="text-[11px] text-neutral-600 truncate">{req.purpose}</div>
                      </td>

                      {/* Reminder History */}
                      <td className="py-3 px-4 font-mono">
                        {req.remindersSent && req.remindersSent.length > 0 ? (
                          <div className="text-[11px] space-y-0.5">
                            <span className="inline-block font-black text-black bg-yellow-400 px-2 py-0.5 border border-black uppercase text-[10px]">
                              총 {req.remindersSent.length}회 발송됨
                            </span>
                            <div className="text-[10px] text-neutral-500">
                              최근: {req.remindersSent[0].sentAt}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-neutral-400">미발송</span>
                        )}
                      </td>

                      {/* Admin Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Send Reminder Email */}
                          <button
                            onClick={() => setSelectedRequestForMail(req)}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-1"
                            title="SMTP 사내 독촉 메일 발송"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            독촉 메일
                          </button>

                          {/* Force Close */}
                          <button
                            onClick={() =>
                              setActionTargetRequest({
                                request: req,
                                type: 'FORCE_CLOSE',
                              })
                            }
                            className="px-3 py-1.5 bg-white hover:bg-neutral-100 text-black text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors"
                            title="관리자 직권 강제 종결"
                          >
                            강제종결
                          </button>

                          {/* Mark Lost */}
                          <button
                            onClick={() =>
                              setActionTargetRequest({
                                request: req,
                                type: 'MARK_LOST',
                              })
                            }
                            className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-300 text-black border-2 border-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors"
                            title="분실 신고 및 처리"
                          >
                            분실
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reminder Mail Modal */}
      {selectedRequestForMail && (
        <MailModal
          request={selectedRequestForMail}
          onClose={() => setSelectedRequestForMail(null)}
        />
      )}

      {/* Action Dialog (Force Close / Mark Lost) */}
      {actionTargetRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-black uppercase font-display tracking-tight text-black flex items-center gap-2 border-b-2 border-black pb-3">
              <AlertTriangle className="w-5 h-5 text-black" />
              {actionTargetRequest.type === 'FORCE_CLOSE' ? '관리자 직권 강제 종결 처리 (FORCE_CLOSE)' : '자산 분실 처리 (MARK_LOST)'}
            </h3>
            <p className="text-xs font-mono text-neutral-700 bg-neutral-100 p-3 border-2 border-black">
              대상 품목: <strong>[{actionTargetRequest.request.item.assetCode}] {actionTargetRequest.request.item.name}</strong><br />
              신청자: <strong>{actionTargetRequest.request.requesterName} ({actionTargetRequest.request.requesterDept})</strong>
            </p>
            <div>
              <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                처리 사유 및 특이사항 입력 *
              </label>
              <textarea
                rows={3}
                placeholder={
                  actionTargetRequest.type === 'FORCE_CLOSE'
                    ? '예: 현장 프로젝트 연장으로 인한 본사 기기 대체 배정, 관리자 유선 확인 완료 등'
                    : '예: 외부 시험소 이동 중 파손/분실 사고 발생, 사고 경위서 접수 완료'
                }
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                className="w-full text-xs p-3 border-2 border-black bg-white focus:outline-hidden font-medium"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
              <button
                onClick={() => {
                  setActionTargetRequest(null);
                  setActionNote('');
                }}
                className="px-4 py-2 text-xs font-black uppercase text-black bg-white hover:bg-neutral-100 border-2 border-black"
              >
                취소
              </button>
              <button
                onClick={handleActionConfirm}
                className="px-4 py-2 text-xs font-black uppercase text-white bg-rose-600 hover:bg-rose-700 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                확인 및 조치 적용
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
