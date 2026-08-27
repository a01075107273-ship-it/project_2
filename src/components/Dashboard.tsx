import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Boxes,
  ArrowUpRight,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  QrCode,
  Send,
  Building2,
  Calendar,
  AlertOctagon,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Tag
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

export const Dashboard: React.FC = () => {
  const {
    items,
    requests,
    setActiveTab,
    setSelectedOverdueFilter,
    currentUser,
    setSelectedItemForModal,
  } = useApp();

  // Metrics calculation
  const totalItemsCount = items.length;
  const checkedOutCount = items.filter((i) => i.currentStatus === 'CHECKED_OUT').length;
  const pendingApprovalsCount = requests.filter((r) => r.status === 'PENDING_APPROVAL').length;
  const overdueRequests = requests.filter((r) => r.status === 'OVERDUE');
  const overdueCount = overdueRequests.length;
  const returnedCount = requests.filter((r) => r.status === 'RETURNED').length;
  const consumedCount = requests.filter((r) => r.status === 'CONSUMED').length;

  // Chart 1: Status Distribution
  const statusData = [
    { name: '보관중(반출가능)', value: items.filter((i) => i.currentStatus === 'AVAILABLE').length, color: '#10b981' },
    { name: '반출중(정상)', value: checkedOutCount, color: '#3b82f6' },
    { name: '기한초과(미반납)', value: overdueCount, color: '#ef4444' },
    { name: '소모/종결', value: items.filter((i) => i.currentStatus === 'CONSUMED' || i.currentStatus === 'FORCE_CLOSED').length, color: '#8b5cf6' },
  ].filter((d) => d.value > 0);

  // Chart 2: Category Breakdown
  const categoryData = [
    {
      name: '시약(화학/바이오)',
      total: items.filter((i) => i.category === 'REAGENT').length,
      out: items.filter((i) => i.category === 'REAGENT' && (i.currentStatus === 'CHECKED_OUT' || i.currentStatus === 'OVERDUE')).length,
    },
    {
      name: 'IT/전자기기',
      total: items.filter((i) => i.category === 'ELECTRONICS').length,
      out: items.filter((i) => i.category === 'ELECTRONICS' && (i.currentStatus === 'CHECKED_OUT' || i.currentStatus === 'OVERDUE')).length,
    },
    {
      name: '연구/일반자산',
      total: items.filter((i) => i.category === 'ASSET').length,
      out: items.filter((i) => i.category === 'ASSET' && (i.currentStatus === 'CHECKED_OUT' || i.currentStatus === 'OVERDUE')).length,
    },
    {
      name: '샘플/소모품',
      total: items.filter((i) => i.category === 'SAMPLE_CONSUMABLE').length,
      out: items.filter((i) => i.category === 'SAMPLE_CONSUMABLE' && (i.currentStatus === 'CHECKED_OUT' || i.currentStatus === 'OVERDUE')).length,
    },
  ];

  // Recent 6 transactions
  const recentActivities = requests.slice(0, 6);

  const handleOverdueCardClick = () => {
    setSelectedOverdueFilter(null);
    setActiveTab('overdue_management');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if Overdue items exist */}
      {overdueCount > 0 && (
        <div className="bg-rose-600 text-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-black text-yellow-400 flex items-center justify-center shrink-0 border border-black">
              <AlertOctagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest">
                  CRITICAL_LOCKOUT
                </span>
                <h3 className="text-sm font-black uppercase tracking-tight text-white">
                  기한 초과 미반납 건 {overdueCount}건 감지 (신규 반출 자동 차단)
                </h3>
              </div>
              <p className="text-xs text-rose-100 mt-1 font-medium">
                사내 규정에 따라 미반납자의 신규 반출이 시스템적으로 잠겨있습니다. 독촉 메일을 발송하거나 강제 종결 조치하십시오.
              </p>
            </div>
          </div>
          <button
            onClick={handleOverdueCardClick}
            className="self-start sm:self-center px-4 py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase tracking-wider border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-colors flex items-center gap-2 whitespace-nowrap active:translate-x-[1px] active:translate-y-[1px]"
          >
            <Send className="w-3.5 h-3.5 text-yellow-400" />
            기한초과 독촉 관리 바로가기
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div
          onClick={() => setActiveTab('items')}
          className="bg-white p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-neutral-50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-neutral-500">
              01. TOTAL_ASSETS
            </span>
            <div className="w-8 h-8 bg-neutral-100 border border-black text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-black tracking-tighter font-display">{totalItemsCount}</span>
            <span className="text-xs font-bold text-neutral-600 uppercase">품목 보유</span>
          </div>
          <div className="mt-3 pt-2 border-t border-neutral-200 text-xs text-black flex items-center justify-between font-black uppercase tracking-tight">
            <span>자산 품목 관리</span>
            <ChevronRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Currently Checked Out */}
        <div
          onClick={() => setActiveTab('checkout_approval')}
          className="bg-white p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-neutral-50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-neutral-500">
              02. CHECKED_OUT
            </span>
            <div className="w-8 h-8 bg-neutral-100 border border-black text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-black tracking-tighter font-display">{checkedOutCount}</span>
            <span className="text-xs font-bold text-neutral-600 uppercase">건 외부 운용</span>
          </div>
          <div className="mt-3 pt-2 border-t border-neutral-200 text-xs text-black flex items-center justify-between font-black uppercase tracking-tight">
            <span>반출 현황 확인</span>
            <ChevronRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Pending Approvals */}
        <div
          onClick={() => setActiveTab('checkout_approval')}
          className="bg-white p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-neutral-50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-neutral-500">
              03. PENDING_APPROVAL
            </span>
            <div className="w-8 h-8 bg-neutral-100 border border-black text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-black tracking-tighter font-display">{pendingApprovalsCount}</span>
            <span className="text-xs font-bold text-neutral-600 uppercase">건 승인 대기</span>
          </div>
          <div className="mt-3 pt-2 border-t border-neutral-200 text-xs text-black flex items-center justify-between font-black uppercase tracking-tight">
            <span>팀장 결재함 열기</span>
            <ChevronRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Overdue (CLICKABLE DRILLDOWN PER PRD 4.3) */}
        <div
          onClick={handleOverdueCardClick}
          className={`p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group relative overflow-hidden ${
            overdueCount > 0
              ? 'bg-rose-50 hover:bg-rose-100/80 border-rose-600'
              : 'bg-white hover:bg-neutral-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-rose-600">
              04. OVERDUE_WARNING
            </span>
            <div className={`w-8 h-8 border border-black flex items-center justify-center ${
              overdueCount > 0 ? 'bg-rose-600 text-white' : 'bg-neutral-100 text-black'
            }`}>
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-3xl font-black tracking-tighter font-display ${overdueCount > 0 ? 'text-rose-600' : 'text-black'}`}>
              {overdueCount}
            </span>
            <span className="text-xs font-bold text-rose-700 uppercase">건 미반납</span>
          </div>
          <div className="mt-3 pt-2 border-t border-rose-300 text-xs text-rose-700 flex items-center justify-between font-black uppercase tracking-tight">
            <span>독촉 & 제재 관리</span>
            <ChevronRight className="w-4 h-4 text-rose-600 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Quick Action Buttons with Bold Brutalist Design */}
      <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center justify-between mb-4 border-b-2 border-black pb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-black" />
            <h3 className="text-xs font-mono font-black text-black uppercase tracking-widest">
              QUICK_ACTIONS // 빠른 실행 워크플로우
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase">ENTERPRISE_WORKFLOW</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setActiveTab('checkout_approval')}
            className="flex items-center gap-3 p-3.5 bg-neutral-100 hover:bg-black hover:text-white border-2 border-black text-left transition-colors group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
          >
            <div className="w-9 h-9 bg-white group-hover:bg-neutral-800 border border-black text-black group-hover:text-white flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-tight">신규 반출 신청</div>
              <div className="text-[10px] font-mono text-neutral-600 group-hover:text-neutral-300 font-bold uppercase">OUTBOUND REQ</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('infodesk')}
            className="flex items-center gap-3 p-3.5 bg-neutral-100 hover:bg-black hover:text-white border-2 border-black text-left transition-colors group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
          >
            <div className="w-9 h-9 bg-white group-hover:bg-neutral-800 border border-black text-black group-hover:text-white flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-tight">인포데스크 스캔</div>
              <div className="text-[10px] font-mono text-neutral-600 group-hover:text-neutral-300 font-bold uppercase">BARCODE DESK</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('excel_upload')}
            className="flex items-center gap-3 p-3.5 bg-neutral-100 hover:bg-black hover:text-white border-2 border-black text-left transition-colors group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
          >
            <div className="w-9 h-9 bg-white group-hover:bg-neutral-800 border border-black text-black group-hover:text-white flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-tight">엑셀 일괄 등록</div>
              <div className="text-[10px] font-mono text-neutral-600 group-hover:text-neutral-300 font-bold uppercase">EXCEL BATCH</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('overdue_management')}
            className="flex items-center gap-3 p-3.5 bg-neutral-100 hover:bg-black hover:text-white border-2 border-black text-left transition-colors group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
          >
            <div className="w-9 h-9 bg-white group-hover:bg-neutral-800 border border-black text-black group-hover:text-white flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-tight">미반납 독촉 관리</div>
              <div className="text-[10px] font-mono text-neutral-600 group-hover:text-neutral-300 font-bold uppercase">OVERDUE LOCK</div>
            </div>
          </button>
        </div>
      </div>

      {/* Visual Charts Grid (PRD 4.3: 전체 반입/반출 현황 및 기한초과 건수 시각화 그래프) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Status Pie Chart */}
        <div className="bg-white p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2 border-b-2 border-black pb-2">
            <div>
              <h3 className="text-sm font-black uppercase tracking-tight text-black font-display">자산 상태별 분포</h3>
              <p className="text-[11px] font-mono font-bold text-neutral-500 uppercase">STATUS DISTRIBUTION</p>
            </div>
            <span className="bg-black text-white px-2 py-0.5 text-[9px] font-mono font-bold uppercase">CHART_01</span>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  onClick={(entry: any) => {
                    if (String(entry?.name || '').includes('기한초과')) {
                      handleOverdueCardClick();
                    }
                  }}
                  cursor="pointer"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#000" strokeWidth={1.5} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any) => [`${value}건`, name]}
                  contentStyle={{ fontSize: '11px', border: '2px solid black', borderRadius: '0px', boxShadow: '2px 2px 0px black' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t-2 border-black text-xs font-mono">
            {statusData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 bg-neutral-100 p-1 border border-black">
                <span className="w-2.5 h-2.5 border border-black" style={{ backgroundColor: item.color }} />
                <span className="text-black font-bold truncate text-[11px]">{item.name}</span>
                <span className="font-black text-black ml-auto text-[11px]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Category Breakdown */}
        <div className="bg-white p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2 border-b-2 border-black pb-2">
            <div>
              <h3 className="text-sm font-black uppercase tracking-tight text-black font-display">카테고리별 자산 보유 및 반출 현황</h3>
              <p className="text-[11px] font-mono font-bold text-neutral-500 uppercase">CATEGORY BREAKDOWN & UTILIZATION</p>
            </div>
            <span className="bg-black text-white px-2 py-0.5 text-[9px] font-mono font-bold uppercase">CHART_02</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#000" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#000" />
                <Tooltip
                  formatter={(value: any, name: any) => [
                    `${value}건`,
                    name === 'total' ? '총 보유 수량' : '현재 반출중',
                  ]}
                  contentStyle={{ fontSize: '11px', border: '2px solid black', borderRadius: '0px', boxShadow: '2px 2px 0px black' }}
                />
                <Legend
                  formatter={(value) => (value === 'total' ? '총 보유 수량' : '현재 반출/기한초과 수량')}
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px', fontWeight: 'bold' }}
                />
                <Bar dataKey="total" fill="#e5e7eb" stroke="#000" strokeWidth={1.5} />
                <Bar dataKey="out" fill="#000000" stroke="#000" strokeWidth={1.5} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 border-t-2 border-black flex items-center justify-between text-xs font-mono text-black font-bold uppercase">
            <span>* 위험물 시약 & IT기기는 바코드 스캔 출고 필수 준수</span>
            <span className="bg-yellow-400 text-black px-2 py-0.5 border border-black text-[10px]">HAZMAT / DLP ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="p-4 bg-neutral-100 border-b-2 border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-black" />
            <h3 className="text-sm font-black uppercase tracking-tight text-black font-display">
              최근 반출·반입 및 결재 활동 로그 (RECENT_ACTIVITY)
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('checkout_approval')}
            className="text-xs bg-black text-white hover:bg-neutral-800 px-3 py-1 font-black uppercase tracking-wider flex items-center gap-1 border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
          >
            전체 내역 보기
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-200 text-black font-mono font-black border-b-2 border-black uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">신청번호</th>
                <th className="py-3 px-4">자산/품목명</th>
                <th className="py-3 px-4">카테고리</th>
                <th className="py-3 px-4">신청자/부서</th>
                <th className="py-3 px-4">반입예정일</th>
                <th className="py-3 px-4">현재 상태</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-neutral-200">
              {recentActivities.map((req) => (
                <tr key={req.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-black">
                    {req.requestNumber}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-black text-black uppercase">{req.item.name}</div>
                    <div className="text-[10px] font-mono font-bold text-neutral-500">{req.item.assetCode}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-mono font-black uppercase bg-neutral-100 text-black border border-black">
                      {req.item.category === 'REAGENT' ? '시약' :
                       req.item.category === 'ELECTRONICS' ? '전자기기' :
                       req.item.category === 'ASSET' ? '연구자산' : '샘플/소모'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-black">{req.requesterName}</div>
                    <div className="text-[10px] font-mono text-neutral-500">{req.requesterDept}</div>
                  </td>
                  <td className="py-3 px-4">
                    {req.dueDate ? (
                      <span className={`font-mono font-bold ${req.status === 'OVERDUE' ? 'text-rose-600 font-black' : 'text-black'}`}>
                        {req.dueDate}
                      </span>
                    ) : (
                      <span className="text-neutral-400 font-mono">반입면제(소모)</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-black uppercase border border-black ${
                      req.status === 'OVERDUE' ? 'bg-rose-600 text-white' :
                      req.status === 'CHECKED_OUT' ? 'bg-black text-white' :
                      req.status === 'APPROVED' ? 'bg-yellow-400 text-black' :
                      req.status === 'PENDING_APPROVAL' ? 'bg-neutral-200 text-black' :
                      req.status === 'RETURNED' ? 'bg-emerald-500 text-white' :
                      'bg-purple-600 text-white'
                    }`}>
                      {req.status === 'OVERDUE' && <AlertOctagon className="w-3 h-3 text-white" />}
                      {req.status === 'CHECKED_OUT' && <ArrowUpRight className="w-3 h-3 text-white" />}
                      {req.status === 'APPROVED' && <CheckCircle2 className="w-3 h-3 text-black" />}
                      {req.status === 'PENDING_APPROVAL' && <Clock className="w-3 h-3 text-black" />}
                      
                      {req.status === 'PENDING_APPROVAL' ? '승인대기' :
                       req.status === 'APPROVED' ? '승인완료(반출대기)' :
                       req.status === 'REJECTED' ? '반려됨' :
                       req.status === 'CHECKED_OUT' ? '반출중' :
                       req.status === 'RETURNED' ? '반입완료' :
                       req.status === 'OVERDUE' ? '기한초과(미반납)' :
                       req.status === 'CONSUMED' ? '소모종결' : '강제종결'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedItemForModal(req.item)}
                      className="p-1.5 text-black hover:bg-neutral-200 border border-black transition-colors"
                      title="바코드 라벨 및 상세"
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
    </div>
  );
};
