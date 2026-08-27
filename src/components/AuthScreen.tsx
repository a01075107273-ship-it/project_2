import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Lock,
  Mail,
  User,
  ShieldCheck,
  Eye,
  EyeOff,
  Database,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Settings,
  ChevronRight
} from 'lucide-react';
import { UserRole } from '../types';
import { getStoredSupabaseConfig } from '../lib/supabase';
import { SupabaseConfigModal } from './SupabaseConfigModal';

export const AuthScreen: React.FC = () => {
  const {
    signIn,
    signUp,
    demoLogin,
    users,
    authLoading,
    authError,
    setAuthError,
  } = useApp();

  const [tab, setTab] = useState<'LOGIN' | 'SIGN_UP' | 'DEMO'>('LOGIN');
  const [showPassword, setShowPassword] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('바이오연구1팀');
  const [role, setRole] = useState<UserRole>('EMPLOYEE');
  const [roleTitle, setRoleTitle] = useState('연구원');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const supabaseConfig = getStoredSupabaseConfig();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    if (!email || !password) {
      setAuthError('이메일과 비밀번호를 입력해주세요.');
      return;
    }
    const result = await signIn(email, password);
    if (result.success) {
      setSuccessMsg('로그인 성공! 시스템에 접속 중입니다...');
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    if (!email || !password || !name) {
      setAuthError('모든 필수 항목을 입력해주세요.');
      return;
    }
    if (password.length < 6) {
      setAuthError('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    const result = await signUp(email, password, {
      name,
      department,
      role,
      roleTitle,
      avatar: `https://images.unsplash.com/photo-${role === 'ADMIN' ? '1534528741775-53994a69daeb' : role === 'APPROVER' ? '1472099645785-5658abf4ff4e' : '1507003211169-0a1dd7228f2d'}?w=150&auto=format&fit=crop&q=80`,
    });

    if (result.success) {
      setSuccessMsg('Supabase 계정 등록이 완료되었습니다! 로그인 상태로 전환됩니다.');
    }
  };

  return (
    <div className="min-h-screen bg-[#E5E7EB] flex flex-col justify-center items-center px-4 py-8 font-sans selection:bg-black selection:text-white">
      {/* Container Box with Brutalist Hard Shadow */}
      <div className="max-w-xl w-full bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        {/* Top Header */}
        <div className="bg-black text-white p-6 border-b-2 border-black">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-400 text-black border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-black uppercase font-display tracking-tight text-white">
                  사내 시약·자산·전자기기 관리 시스템
                </h1>
                <p className="text-xs font-mono text-neutral-300 font-bold uppercase tracking-wider">
                  AUTH_PORTAL · SUPABASE INTEGRATED
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Supabase Status Bar */}
        <div className="bg-neutral-100 px-6 py-3 border-b-2 border-black flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-black shrink-0" />
            <span className="font-bold text-neutral-600 uppercase">Supabase:</span>
            {supabaseConfig.isConfigured ? (
              <span className="inline-flex items-center gap-1 font-black text-black bg-yellow-400 px-2 py-0.5 border border-black uppercase text-[10px]">
                <CheckCircle2 className="w-3 h-3 text-black" />
                CONNECTED ({supabaseConfig.url.replace(/^https?:\/\//, '').slice(0, 20)}...)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-black text-white bg-rose-600 px-2 py-0.5 border border-black uppercase text-[10px]">
                <AlertCircle className="w-3 h-3 text-white" />
                파라미터 미설정
              </span>
            )}
          </div>

          <button
            onClick={() => setIsConfigModalOpen(true)}
            className="px-2.5 py-1 bg-white hover:bg-neutral-200 text-black font-black uppercase text-[10px] border border-black flex items-center gap-1 self-start sm:self-auto transition-colors"
          >
            <Settings className="w-3 h-3" />
            Supabase 파라미터 설정
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 border-b-2 border-black bg-neutral-200 text-xs font-mono font-black uppercase">
          <button
            onClick={() => {
              setTab('LOGIN');
              setAuthError(null);
              setSuccessMsg(null);
            }}
            className={`py-3 text-center border-r-2 border-black transition-colors ${
              tab === 'LOGIN' ? 'bg-white text-black' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            01. 로그인 (LOGIN)
          </button>
          <button
            onClick={() => {
              setTab('SIGN_UP');
              setAuthError(null);
              setSuccessMsg(null);
            }}
            className={`py-3 text-center border-r-2 border-black transition-colors ${
              tab === 'SIGN_UP' ? 'bg-white text-black' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            02. 회원가입 (SIGN UP)
          </button>
          <button
            onClick={() => {
              setTab('DEMO');
              setAuthError(null);
              setSuccessMsg(null);
            }}
            className={`py-3 text-center transition-colors flex items-center justify-center gap-1 ${
              tab === 'DEMO' ? 'bg-white text-black' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-black" />
            03. 빠른 체험 (DEMO)
          </button>
        </div>

        {/* Error / Success Notifications */}
        <div className="p-6 pb-0 space-y-3">
          {authError && (
            <div className="p-3 bg-rose-50 border-2 border-rose-600 text-rose-900 text-xs font-mono flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-black uppercase block">인증 오류</span>
                <span>{authError}</span>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-yellow-100 border-2 border-black text-black text-xs font-mono flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-black shrink-0 mt-0.5" />
              <div>
                <span className="font-black uppercase block">처리 완료</span>
                <span>{successMsg}</span>
              </div>
            </div>
          )}
        </div>

        {/* Main Body Forms */}
        <div className="p-6 space-y-5">
          {/* TAB 1: LOGIN */}
          {tab === 'LOGIN' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                  사내 이메일 계정 (EMAIL) *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="user@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs font-mono font-bold pl-9 pr-3 py-2.5 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                  비밀번호 (PASSWORD) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs font-mono font-bold pl-9 pr-10 py-2.5 border-2 border-black bg-white focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-neutral-500 hover:text-black"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 bg-black hover:bg-neutral-800 text-white font-mono font-black uppercase text-xs border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {authLoading ? 'Supabase 인증 처리 중...' : '로그인 (SIGN IN)'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {!supabaseConfig.isConfigured && (
                <div className="p-3 bg-neutral-100 border border-neutral-300 text-[11px] font-mono text-neutral-700 flex items-start gap-2">
                  <Database className="w-3.5 h-3.5 text-neutral-600 shrink-0 mt-0.5" />
                  <div>
                    <span>Supabase 프로젝트가 아직 미연동된 경우 상단의 <strong>[Supabase 파라미터 설정]</strong>을 누르거나 <strong>[03. 빠른 체험]</strong> 탭을 이용하실 수 있습니다.</span>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* TAB 2: SIGN UP */}
          {tab === 'SIGN_UP' && (
            <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    사내 이메일 (EMAIL) *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="user@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    비밀번호 (6자 이상) *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    사용자 성명 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="홍길동"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    소속 부서 *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  >
                    <option value="바이오연구1팀">바이오연구1팀</option>
                    <option value="합성연구2팀">합성연구2팀</option>
                    <option value="신약개발팀">신약개발팀</option>
                    <option value="IT자산운영팀">IT자산운영팀</option>
                    <option value="품질관리(QC)팀">품질관리(QC)팀</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                  사내 역할 및 권한 (ROLE) *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'EMPLOYEE' as UserRole, title: '연구원/신청자', desc: '반출 신청 및 조회' },
                    { id: 'APPROVER' as UserRole, title: '팀장/승인자', desc: '부서 결재 및 승인' },
                    { id: 'ADMIN' as UserRole, title: '자산관리자', desc: '전체 자산/제재 관리' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setRole(r.id);
                        setRoleTitle(r.title);
                      }}
                      className={`p-2 text-left border-2 font-mono transition-colors ${
                        role === r.id
                          ? 'bg-yellow-400 text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                          : 'bg-white text-black border-neutral-300 hover:border-black'
                      }`}
                    >
                      <div className="text-[11px] font-black uppercase">{r.title}</div>
                      <div className="text-[9px] text-neutral-600 font-sans mt-0.5">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-black font-mono font-black uppercase text-xs border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {authLoading ? 'Supabase 사용자 생성 중...' : 'Supabase 계정 등록 (REGISTER)'}
                  <ShieldCheck className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: QUICK DEMO */}
          {tab === 'DEMO' && (
            <div className="space-y-3">
              <div className="p-3 bg-neutral-100 border-2 border-black text-xs font-mono">
                <span className="font-black uppercase block text-black">
                  // 테스트용 사전 등록 계정 즉시 로그인
                </span>
                <p className="text-neutral-700 mt-1 font-sans text-xs">
                  Supabase 파라미터가 없거나 역할별 기능(신청자 결재선, 미반납 제재 락아웃, 인포데스크 바코드 스캐너)을 바로 검증하려면 아래 계정 중 하나를 선택하세요.
                </p>
              </div>

              <div className="space-y-2">
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => demoLogin(u)}
                    className="w-full text-left p-3 bg-white hover:bg-neutral-100 border-2 border-black text-black transition-all flex items-center justify-between shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-9 h-9 object-cover border border-black"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black uppercase">{u.name}</span>
                          <span className="text-[10px] font-mono font-bold bg-neutral-200 px-1.5 py-0.2 border border-black uppercase">
                            {u.role === 'ADMIN' ? '관리자' : u.role === 'APPROVER' ? '승인자' : '신청자'}
                          </span>
                          {u.id === 'USR-002' && (
                            <span className="text-[9px] font-mono font-bold bg-rose-600 text-white px-1">
                              미반납 제재 대상
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-600 mt-0.5">
                          {u.email} · {u.department} ({u.roleTitle})
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-black shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Global Footer */}
        <div className="bg-neutral-100 p-4 border-t-2 border-black text-center text-xs font-mono text-neutral-600">
          SECURE_AUTH_LAYER // SUPABASE JS V2 // RBAC_PERMISSION_CONTROL
        </div>
      </div>

      {/* Supabase Parameter Configuration Modal */}
      <SupabaseConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigSaved={() => {
          setSuccessMsg('Supabase 설정이 업데이트되었습니다.');
        }}
      />
    </div>
  );
};
