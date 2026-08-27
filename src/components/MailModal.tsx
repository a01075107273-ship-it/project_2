import React, { useState } from 'react';
import { CheckoutRequest } from '../types';
import { useApp } from '../context/AppContext';
import { X, Send, Mail, AlertTriangle, CheckCircle, Clock, ShieldAlert } from 'lucide-react';

interface MailModalProps {
  request: CheckoutRequest | null;
  onClose: () => void;
}

export const MailModal: React.FC<MailModalProps> = ({ request, onClose }) => {
  const { sendReminderEmail, currentUser } = useApp();
  
  if (!request) return null;

  // Calculate overdue days
  const today = new Date();
  const dueDate = request.dueDate ? new Date(request.dueDate) : new Date();
  const diffTime = today.getTime() - dueDate.getTime();
  const overdueDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const defaultSubject = `[긴급 독촉] 사내 자산 [${request.item.assetCode}] ${request.item.name} 반입 기한(${request.dueDate}) 초과 안내`;
  const defaultBody = `안녕하세요, ${request.requesterName} ${request.requesterDept} 연구원님.

사내 자산·시약·전자기기 관리 규정에 따라 아래와 같이 반출된 자산의 반입 예정일이 경과되었음을 알려드립니다.

■ 반출 신청 번호: ${request.requestNumber}
■ 품목명: [${request.item.assetCode}] ${request.item.name}
■ 품목 구분: ${request.item.category}
■ 반입 예정일: ${request.dueDate}
■ 현재 초과 일수: ${overdueDays}일 경과
■ 반출 목적: ${request.purpose}
■ 반출 목적지: ${request.destination}

※ 안내 사항:
기한 초과 미반납 건이 존재하는 경우, 사내 보안 및 자산 관리 정책에 의해 【신규 반출 신청이 원천 차단】됩니다.
실물 자산을 인포데스크로 신속히 반입하여 바코드 검수를 완료하시거나, 부득이한 사유가 있는 경우 관리팀으로 문의 바랍니다.

- 발송 부서: 보안·자산관리팀 (인포데스크)
- 발송자: ${currentUser.name} (${currentUser.department})`;

  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState(defaultBody);
  const [isSent, setIsSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendReminderEmail(request.id, subject, body);
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in duration-200">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-xl w-full overflow-hidden">
        {/* Header */}
        <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-white" />
            <h3 className="font-black uppercase font-display tracking-tight text-lg">사내 미반납 독촉 메일 발송 (SMTP_DISPATCHER)</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-black p-1 border border-transparent hover:border-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSent ? (
          <div className="p-10 text-center space-y-4">
            <div className="w-16 h-16 bg-yellow-400 text-black border-2 border-black flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <CheckCircle className="w-10 h-10 text-black" />
            </div>
            <h4 className="text-xl font-black uppercase font-display text-black">사내 메일 전송 완료 (SENT_SUCCESS)</h4>
            <p className="text-sm font-mono text-neutral-700">
              <strong>{request.requesterName}</strong> ({request.requesterEmail})님에게<br />
              성공적으로 독촉 메일 및 시스템 알림이 전송되었습니다.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="p-6 space-y-4">
            {/* Warning summary box */}
            <div className="bg-rose-100 border-2 border-black p-3.5 flex items-start gap-3 text-xs text-black">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-black uppercase font-mono">기한 초과 {overdueDays}일째 미반납 품목입니다.</span>
                <p className="text-neutral-800 mt-0.5 font-sans">
                  현재 해당 사용자({request.requesterName})는 사내 반출 신청 제재 정책에 따라 <strong>신규 반출이 자동 차단</strong>된 상태입니다.
                </p>
              </div>
            </div>

            {/* Recipient info */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-neutral-100 p-3 border-2 border-black font-mono">
              <div>
                <span className="text-neutral-500 font-bold uppercase">수신 대상자:</span>{' '}
                <span className="font-black text-black">{request.requesterName} ({request.requesterDept})</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold uppercase">이메일 주소:</span>{' '}
                <span className="font-semibold text-black">{request.requesterEmail}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold uppercase">자산 번호:</span>{' '}
                <span className="text-black font-black bg-yellow-400 px-1 border border-black">{request.item.assetCode}</span>
              </div>
              <div>
                <span className="text-neutral-500 font-bold uppercase">반입 예정일:</span>{' '}
                <span className="font-black text-rose-600">{request.dueDate}</span>
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                메일 제목 (Subject) *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black focus:outline-hidden"
              />
            </div>

            {/* Body */}
            <div>
              <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                메일 본문 (Body Content) *
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={7}
                required
                className="w-full text-xs font-mono p-3 border-2 border-black focus:outline-hidden leading-relaxed resize-none bg-neutral-50"
              />
            </div>

            {/* Previous Reminders Sent Count */}
            {request.remindersSent && request.remindersSent.length > 0 && (
              <div className="text-xs font-mono text-neutral-600 bg-neutral-100 p-2.5 border border-black flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-neutral-700" />
                <span>이전 독촉 메일 발송 이력: 총 <strong>{request.remindersSent.length}회</strong> 발송됨 (최근: {request.remindersSent[0].sentAt})</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-black uppercase text-black bg-white hover:bg-neutral-100 border-2 border-black transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-black uppercase text-white bg-rose-600 hover:bg-rose-700 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                SMTP 사내 메일 발송
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
