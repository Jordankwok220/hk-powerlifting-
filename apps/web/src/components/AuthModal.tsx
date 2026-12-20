'use client';

import React, { useState } from 'react';
import { type Locale } from '@hkbarbell/i18n';
import { X, Mail, Lock, User, ShieldCheck, Cloud, Sparkles } from 'lucide-react';
import { useAuth } from './AuthContext';

interface Props {
  locale: Locale;
  onClose: () => void;
}

type AuthTab = 'signin' | 'signup' | 'magic';

export default function AuthModal({ locale, onClose }: Props) {
  const isZh = locale === 'zh-HK';
  const { cloudEnabled, signInWithPassword, signUpWithPassword, signInWithMagicLink, signInDemo } = useAuth();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim()) {
      setErrorMsg(isZh ? '請輸入電郵地址' : 'Please enter your email');
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'magic') {
        const res = await signInWithMagicLink(email.trim());
        if (res.error) setErrorMsg(res.error);
        else setInfoMsg(isZh ? '已寄出 Magic Link 登入連結，請檢查電郵信箱。' : 'Magic link sent! Please check your inbox.');
      } else if (tab === 'signup') {
        if (password.length < 6) {
          setErrorMsg(isZh ? '密碼最少需要 6 個字元' : 'Password must be at least 6 characters');
          return;
        }
        const res = await signUpWithPassword(email.trim(), password, displayName.trim());
        if (res.error) setErrorMsg(res.error);
        else if (res.needsConfirm) {
          setInfoMsg(isZh ? '註冊成功！請到電郵點擊驗證連結完成開戶。' : 'Signed up! Please verify your email to continue.');
        } else {
          onClose();
        }
      } else {
        const res = await signInWithPassword(email.trim(), password);
        if (res.error) setErrorMsg(res.error);
        else onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="surface-card w-full max-w-md rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className={`h-4 w-4 ${cloudEnabled ? 'text-emerald-400' : 'text-amber-400'}`} />
            <h2 className="text-base font-bold text-white">
              {isZh ? '港力會員登入 / 雲端同步' : 'HKBarbell Member Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#9aa3b2] hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status banner */}
        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            cloudEnabled
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
          }`}
        >
          {cloudEnabled
            ? isZh
              ? '✓ 已連接 Supabase 雲端資料庫：登入後訓練日誌、常用場地、評分及場主上架將自動跨裝置同步。'
              : '✓ Connected to Supabase Cloud: Logs, favorites, ratings & owner submissions sync across devices.'
            : isZh
              ? '目前未偵測到 Supabase 環境變數，系統自動啟用本地預覽模式。你可以直接點下方按鈕一鍵體驗「會員」或「管理員 /admin」權限！'
              : 'Supabase env vars not configured yet. Use quick Demo Mode below to test Member or Admin (/admin) flows.'}
        </div>

        {/* Mode tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#0d0f12] p-1 text-xs font-semibold">
          {(
            [
              { id: 'signin', zh: '密碼登入', en: 'Sign In' },
              { id: 'signup', zh: '註冊新帳號', en: 'Sign Up' },
              { id: 'magic', zh: '電郵免密', en: 'Magic Link' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setErrorMsg('');
                setInfoMsg('');
              }}
              className={`rounded-md py-1.5 transition ${
                tab === item.id ? 'bg-[#171b22] text-white' : 'text-[#9aa3b2] hover:text-white'
              }`}
            >
              {isZh ? item.zh : item.en}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'signup' && (
            <div>
              <label className="mb-1 block text-xs text-[#9aa3b2]">
                {isZh ? '顯示名稱（選填）' : 'Display Name (optional)'}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6b7485]" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={isZh ? '例如：Ken (83kg)' : 'e.g. Ken (83kg)'}
                  className="input-dark w-full rounded-lg py-2 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-[#9aa3b2]">
              {isZh ? '電郵地址' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6b7485]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-dark w-full rounded-lg py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {tab !== 'magic' && (
            <div>
              <label className="mb-1 block text-xs text-[#9aa3b2]">
                {isZh ? '密碼' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6b7485]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-dark w-full rounded-lg py-2 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {submitting
              ? isZh
                ? '處理中...'
                : 'Processing...'
              : tab === 'signin'
                ? isZh
                  ? '登入帳號'
                  : 'Sign In'
                : tab === 'signup'
                  ? isZh
                    ? '建立港力帳號'
                    : 'Create Account'
                  : isZh
                    ? '寄出免密碼登入連結'
                    : 'Send Magic Link'}
          </button>
        </form>

        {/* Quick Demo Access when Supabase env vars aren't configured yet */}
        {!cloudEnabled && (
          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9aa3b2]">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              {isZh ? '快速體驗（本地預覽模式）' : 'Quick Demo Access'}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  signInDemo('member');
                  onClose();
                }}
                className="btn-secondary rounded-lg px-3 py-2 text-xs font-semibold"
              >
                {isZh ? '以一般會員登入' : 'Demo Member'}
              </button>
              <button
                type="button"
                onClick={() => {
                  signInDemo('admin');
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isZh ? '以管理員登入 (/admin)' : 'Demo Admin (/admin)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
