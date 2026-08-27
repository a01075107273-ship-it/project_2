import React, { useState } from 'react';
import {
  Database,
  Key,
  Globe,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Code
} from 'lucide-react';
import {
  getStoredSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  clearSupabaseConfig
} from '../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved?: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
}) => {
  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [anonKey, setAnonKey] = useState(currentConfig.anonKey);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [showSqlGuide, setShowSqlGuide] = useState(false);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const res = await testSupabaseConnection(url, anonKey);
    setIsTesting(false);
    setTestResult(res);
  };

  const handleSave = () => {
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({
        success: false,
        message: 'Supabase Project URL 및 Anon Key를 모두 입력해주세요.',
      });
      return;
    }
    saveSupabaseConfig(url, anonKey);
    setTestResult({
      success: true,
      message: 'Supabase 파라미터가 성공적으로 저장되었습니다.',
    });
    if (onConfigSaved) onConfigSaved();
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleReset = () => {
    if (window.confirm('저장된 Supabase 연결 설정을 초기화하시겠습니까?')) {
      clearSupabaseConfig();
      setUrl('');
      setAnonKey('');
      setTestResult(null);
      if (onConfigSaved) onConfigSaved();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 animate-in fade-in duration-200">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-black text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-yellow-400" />
            <h3 className="font-black uppercase font-display tracking-tight text-lg">
              Supabase 클라우드 연동 파라미터 설정 (SUPABASE_CONFIG)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-neutral-800 p-1 border border-transparent hover:border-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-black">
          {/* Informational Banner */}
          <div className="bg-yellow-400 border-2 border-black p-3.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-black shrink-0 mt-0.5" />
            <div className="text-xs font-mono">
              <span className="font-black uppercase block">Supabase Authentication & Database Integration</span>
              <p className="mt-0.5 text-neutral-900 font-sans">
                사용자 로그인 및 계정 데이터는 본 설정에 지정된 <strong>Supabase 프로젝트</strong>의 Auth 엔진 및 <code>profiles</code> 데이터베이스에 안전하게 저장됩니다.
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 font-mono">
            {/* Supabase URL */}
            <div>
              <label className="block text-xs font-black uppercase text-black mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-black" />
                  1. Supabase Project URL *
                </span>
                <span className="text-[10px] text-neutral-500 font-normal">
                  예: https://abcdefghijklmn.supabase.co
                </span>
              </label>
              <input
                type="url"
                placeholder="https://your-project-ref.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 border-2 border-black bg-neutral-50 focus:bg-white focus:outline-hidden"
              />
            </div>

            {/* Supabase Anon Key */}
            <div>
              <label className="block text-xs font-black uppercase text-black mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-black" />
                  2. Supabase Anon / Public API Key *
                </span>
                <span className="text-[10px] text-neutral-500 font-normal">
                  Project Settings &gt; API &gt; anon public
                </span>
              </label>
              <textarea
                rows={3}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                className="w-full text-xs font-mono p-3 border-2 border-black bg-neutral-50 focus:bg-white focus:outline-hidden break-all resize-none"
              />
            </div>
          </div>

          {/* Test Status Feedback */}
          {testResult && (
            <div
              className={`p-3.5 border-2 border-black flex items-start gap-2.5 text-xs font-mono ${
                testResult.success
                  ? 'bg-emerald-100 text-emerald-950 font-bold'
                  : 'bg-rose-100 text-rose-950 font-bold'
              }`}
            >
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <span>{testResult.message}</span>
              </div>
            </div>
          )}

          {/* Collapsible SQL Schema Helper */}
          <div className="border-2 border-black bg-neutral-50 p-3.5">
            <button
              type="button"
              onClick={() => setShowSqlGuide(!showSqlGuide)}
              className="w-full flex items-center justify-between text-xs font-mono font-black uppercase text-black"
            >
              <span className="flex items-center gap-1.5">
                <Code className="w-4 h-4 text-black" />
                [선택사항] Supabase profiles 테이블 생성 SQL 쿼리 가이드
              </span>
              <span className="underline text-[11px]">
                {showSqlGuide ? '닫기 ▲' : 'SQL 보기 ▼'}
              </span>
            </button>

            {showSqlGuide && (
              <div className="mt-3 pt-3 border-t-2 border-black text-xs font-mono space-y-2">
                <p className="text-[11px] text-neutral-700 font-sans">
                  Supabase 대시보드 <strong>SQL Editor</strong>에서 아래 쿼리를 실행하시면 사용자 부서 및 역할 정보를 <code>profiles</code> 테이블에 영구 저장 및 동기화할 수 있습니다:
                </p>
                <pre className="bg-black text-yellow-400 p-3 overflow-x-auto text-[11px] border border-black selection:bg-white selection:text-black">
{`-- Create a public profiles table in Supabase
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  name text,
  department text,
  role text default 'EMPLOYEE',
  role_title text,
  avatar text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  last_sign_in_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Allow users to read and update their own profile
create policy "Public profiles are viewable by authenticated users" 
on public.profiles for select using (auth.role() = 'authenticated');

create policy "Users can update own profile" 
on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile" 
on public.profiles for insert with check (auth.uid() = id);`}
                </pre>
              </div>
            )}
          </div>

          {/* Quick External Link */}
          <div className="flex items-center justify-between text-xs font-mono text-neutral-600">
            <span>Supabase 프로젝트가 없으신가요?</span>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black font-black underline flex items-center gap-1 hover:text-neutral-700"
            >
              Supabase Console 열기
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t-2 border-black">
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto px-3.5 py-2 text-xs font-mono font-black uppercase text-rose-700 bg-white hover:bg-rose-50 border-2 border-black"
            >
              설정 초기화
            </button>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTesting || !url || !anonKey}
                className="flex-1 sm:flex-none px-4 py-2 text-xs font-mono font-black uppercase text-black bg-white hover:bg-neutral-100 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                연결 테스트
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="flex-1 sm:flex-none px-5 py-2 text-xs font-mono font-black uppercase text-white bg-black hover:bg-neutral-800 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px]"
              >
                파라미터 저장 및 적용
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
