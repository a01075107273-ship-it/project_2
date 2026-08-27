import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Boxes,
  FileSpreadsheet,
  ClipboardCheck,
  QrCode,
  AlertOctagon,
  Bell,
  UserCheck,
  RotateCcw,
  CheckCircle2,
  ShieldAlert,
  ChevronDown,
  Building2,
  Database,
  LogOut,
  Settings
} from 'lucide-react';
import { SupabaseConfigModal } from './SupabaseConfigModal';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    setCurrentUser,
    users,
    activeTab,
    setActiveTab,
    requests,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    checkUserHasOverdue,
    resetToDefaultData,
    signOut,
    supabaseConfig,
    reloadSupabaseConfig,
  } = useApp();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);

  // Calculate counts for badges
  const overdueCount = requests.filter((r) => r.status === 'OVERDUE').length;
  const pendingApprovalsCount = requests.filter((r) => r.status === 'PENDING_APPROVAL').length;
  const approvedAwaitingOutCount = requests.filter((r) => r.status === 'APPROVED').length;

  const userOverdueStatus = checkUserHasOverdue(currentUser.id);
  const unreadNotifs = notifications.filter(
    (n) => n.userId === currentUser.id && !n.isRead
  );

  const navItems = [
    { id: 'dashboard', label: '종합 대시보드', icon: LayoutDashboard },
    { id: 'items', label: '품목/자산 관리', icon: Boxes },
    { id: 'excel_upload', label: '엑셀 일괄 등록', icon: FileSpreadsheet },
    {
      id: 'checkout_approval',
      label: '반출 신청 & 결재',
      icon: ClipboardCheck,
      badge: pendingApprovalsCount > 0 && currentUser.role === 'APPROVER' ? pendingApprovalsCount : undefined,
      badgeColor: 'bg-amber-500',
    },
    {
      id: 'infodesk',
      label: '인포데스크 스캐너',
      icon: QrCode,
      badge: approvedAwaitingOutCount > 0 ? approvedAwaitingOutCount : undefined,
      badgeColor: 'bg-indigo-500',
    },
    {
      id: 'overdue_management',
      label: '기한초과 미반납 관리',
      icon: AlertOctagon,
      badge: overdueCount > 0 ? overdueCount : undefined,
      badgeColor: 'bg-rose-500',
    },
  ];

  return (
    <header className="bg-white text-black sticky top-0 z-40 border-b-2 border-black shadow-xs">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black text-white flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-black uppercase font-display">
                  사내 시약·자산·전자기기 반출입 관리 시스템
                </h1>
                <span className="hidden md:inline-block px-2 py-0.5 text-[10px] font-mono font-black uppercase tracking-wider bg-yellow-400 text-black border border-black">
                  SYS:v2.6
                </span>
              </div>
              <p className="text-xs text-neutral-600 font-bold uppercase tracking-tight hidden sm:block font-mono">
                REAGENTS · IT ASSETS · BARCODE SCANNER · REAL-TIME APPROVAL · OVERDUE LOCKOUT
              </p>
            </div>
          </div>

          {/* Right Action Tools: Supabase Status, Role Switcher & Notifications */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Supabase Parameter Quick Trigger */}
            <button
              onClick={() => setShowSupabaseModal(true)}
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono font-black uppercase border-2 border-black transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] ${
                supabaseConfig.isConfigured
                  ? 'bg-yellow-400 text-black hover:bg-yellow-300'
                  : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
              }`}
              title="Supabase URL 및 API Key 파라미터 설정"
            >
              <Database className="w-3.5 h-3.5 text-black" />
              <span>
                {supabaseConfig.isConfigured ? 'SUPABASE: CONNECTED' : 'SUPABASE: PARAMS'}
              </span>
            </button>

            {/* Overdue Lockout Banner for current user */}
            {userOverdueStatus.hasOverdue && (
              <div 
                onClick={() => setActiveTab('overdue_management')}
                className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-rose-600 border-2 border-black text-white text-xs font-black uppercase tracking-tight animate-pulse cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                title="기한 초과 미반납 건이 있어 신규 반출 신청이 잠겨있습니다."
              >
                <ShieldAlert className="w-4 h-4 text-white shrink-0" />
                <span>신청 제한 중 (미반납 {userOverdueStatus.count}건)</span>
              </div>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifMenu(!showNotifMenu);
                  setShowUserMenu(false);
                }}
                className="relative p-2 text-black hover:bg-neutral-100 border-2 border-black transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
                title="알림함"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-600 text-white font-mono text-[9px] font-black flex items-center justify-center border border-black">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border-2 border-black text-black z-50 overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <div className="px-4 py-3 bg-black text-white flex items-center justify-between border-b-2 border-black">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-yellow-400" />
                      <span className="font-black text-sm uppercase tracking-wider font-display">시스템 알림 (LOGS)</span>
                      <span className="px-1.5 py-0.2 text-[10px] bg-yellow-400 text-black font-mono font-black">
                        {unreadNotifs.length}건
                      </span>
                    </div>
                    {unreadNotifs.length > 0 && (
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-xs text-neutral-300 hover:text-white font-bold uppercase tracking-tight flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        모두 읽음
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y-2 divide-neutral-200">
                    {notifications.filter((n) => n.userId === currentUser.id).length === 0 ? (
                      <div className="p-6 text-center text-neutral-500 font-mono text-xs font-bold uppercase">
                        수신된 시스템 알림이 없습니다.
                      </div>
                    ) : (
                      notifications
                        .filter((n) => n.userId === currentUser.id)
                        .map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => markNotificationAsRead(notif.id)}
                            className={`p-3.5 text-xs transition-colors cursor-pointer hover:bg-neutral-100 ${
                              !notif.isRead ? 'bg-amber-50/70 font-semibold' : 'text-neutral-700'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <span className={`font-black uppercase tracking-tight ${
                                notif.type === 'DANGER' ? 'text-rose-600' :
                                notif.type === 'WARNING' ? 'text-amber-700' :
                                notif.type === 'SUCCESS' ? 'text-emerald-700' :
                                'text-black'
                              }`}>
                                {notif.title}
                              </span>
                              <span className="text-[10px] font-mono text-neutral-500 whitespace-nowrap font-bold">
                                {notif.createdAt}
                              </span>
                            </div>
                            <p className="text-neutral-800 leading-relaxed text-xs">{notif.message}</p>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Role Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowNotifMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 bg-white hover:bg-neutral-100 border-2 border-black text-black transition-all text-left shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 object-cover border border-black"
                />
                <div className="hidden sm:block">
                  <div className="text-xs font-black leading-tight text-black uppercase">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] font-mono font-bold text-neutral-600 uppercase">
                    {currentUser.roleTitle} · {currentUser.department}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-black" />
              </button>

              {/* User Switcher Dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white border-2 border-black text-black z-50 p-2 overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <div className="px-3 py-2 border-b-2 border-black mb-2 bg-neutral-100 flex items-center justify-between">
                    <span className="text-[10px] font-black text-black uppercase tracking-widest font-mono">
                      // 현재 로그인 계정
                    </span>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowSupabaseModal(true);
                      }}
                      className="text-[10px] font-mono font-black uppercase text-black underline flex items-center gap-1"
                    >
                      <Settings className="w-3 h-3" />
                      설정
                    </button>
                  </div>

                  <div className="p-2 mb-2 bg-neutral-50 border border-neutral-300 text-xs font-mono">
                    <div className="font-black text-black">{currentUser.name}</div>
                    <div className="text-neutral-600 text-[11px] truncate">{currentUser.email}</div>
                    <div className="text-neutral-500 text-[10px] mt-0.5">
                      소속: {currentUser.department} · {currentUser.roleTitle}
                    </div>
                  </div>

                  <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-neutral-600 uppercase">
                    테스트 계정 전환
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {users.map((u) => {
                      const isSelected = u.id === currentUser.id;
                      const hasOverdue = checkUserHasOverdue(u.id).hasOverdue;

                      return (
                        <button
                          key={u.id}
                          onClick={() => {
                            setCurrentUser(u);
                            setShowUserMenu(false);
                          }}
                          className={`w-full text-left p-2 border-2 transition-colors flex items-center gap-3 ${
                            isSelected
                              ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                              : 'border-transparent hover:border-black hover:bg-neutral-100 text-black'
                          }`}
                        >
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-7 h-7 object-cover border border-neutral-400"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black uppercase truncate">{u.name}</span>
                              <span className={`text-[9px] px-1 py-0.2 font-mono font-black uppercase border ${
                                isSelected 
                                  ? 'bg-yellow-400 text-black border-black' 
                                  : 'bg-neutral-200 text-black border-black'
                              }`}>
                                {u.role === 'ADMIN' ? '관리자' : u.role === 'APPROVER' ? '승인자' : '신청자'}
                              </span>
                              {hasOverdue && (
                                <span className="text-[9px] px-1 bg-rose-600 text-white font-mono font-black uppercase">
                                  미반납
                                </span>
                              )}
                            </div>
                            <p className={`text-[11px] truncate font-medium ${isSelected ? 'text-neutral-300' : 'text-neutral-600'}`}>
                              {u.department} · {u.roleTitle}
                            </p>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-yellow-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 mt-2 border-t-2 border-black space-y-1.5">
                    <button
                      onClick={() => {
                        signOut();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-xs font-black uppercase text-black hover:bg-neutral-100 border-2 border-black p-2 flex items-center justify-center gap-1.5 transition-colors font-mono"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      로그아웃 (Sign Out)
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm('모든 데이터를 초기 샘플 데이터로 복원하시겠습니까?')) {
                          resetToDefaultData();
                          setShowUserMenu(false);
                        }
                      }}
                      className="w-full text-[11px] font-black uppercase text-rose-700 hover:bg-rose-50 border border-dashed border-rose-400 p-1.5 flex items-center justify-center gap-1.5 transition-colors font-mono"
                    >
                      <RotateCcw className="w-3 h-3" />
                      샘플 데이터 초기화 (Reset)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs with High Contrast Bold Typography */}
        <nav className="flex space-x-2 overflow-x-auto py-2.5 scrollbar-none border-t border-neutral-200">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-black uppercase tracking-tight whitespace-nowrap transition-all border-2 ${
                  isActive
                    ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-black border-black/20 hover:border-black hover:bg-neutral-100'
                }`}
              >
                <span className="font-mono text-[10px] opacity-70">0{idx + 1}.</span>
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 font-black border border-black ${
                    isActive ? 'bg-yellow-400 text-black' : 'bg-black text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Supabase Parameter Configuration Modal */}
      <SupabaseConfigModal
        isOpen={showSupabaseModal}
        onClose={() => setShowSupabaseModal(false)}
        onConfigSaved={() => {
          reloadSupabaseConfig();
        }}
      />
    </header>
  );
};
