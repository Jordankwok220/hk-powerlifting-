'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { type WeightUnit } from '@hkbarbell/core';
import { DICTIONARY, type Locale } from '@hkbarbell/i18n';
import { Dumbbell, Calculator, MapPin, Trophy, WifiOff, Globe, Shield, X, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import TrainingModule, { type SbdBestKg } from './TrainingModule';
import CalculatorsModule from './CalculatorsModule';
import GymsModule from './GymsModule';
import MeetsRecordsModule from './MeetsRecordsModule';
import { useAuth } from './AuthContext';
import AuthModal from './AuthModal';

type NavTab = 'train' | 'tools' | 'gyms' | 'meets';

export default function HKBarbellApp() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('train');
  const [locale, setLocale] = useState<Locale>('zh-HK');
  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [syncedSbd, setSyncedSbd] = useState<SbdBestKg>({ squat: 200, bench: 130, deadlift: 245 });
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const t = DICTIONARY[locale];
  const isZh = locale === 'zh-HK';

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // ignore SW registration errors in dev
      });
    }
  }, []);

  const navItems: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'train', label: t.nav.train, icon: Dumbbell },
    { id: 'tools', label: t.nav.tools, icon: Calculator },
    { id: 'gyms', label: t.nav.gyms, icon: MapPin },
    { id: 'meets', label: t.nav.meets, icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-[#0d0f12] text-[#f3f5f8]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0d0f12]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            {/* Minimalist IPF Plate Mark */}
            <div className="flex items-center gap-0.5">
              <span className="h-5 w-1.5 rounded-[1px] bg-red-600" />
              <span className="h-5 w-1.5 rounded-[1px] bg-blue-600" />
              <span className="h-4 w-1 rounded-[1px] bg-yellow-400" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">{t.brand}</span>
            <span className="hidden items-center gap-1 rounded bg-white/5 px-2 py-0.5 text-[11px] font-medium text-[#9aa3b2] sm:inline-flex">
              <WifiOff className="h-3 w-3 text-emerald-400" />
              {t.offlineReady}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* KG / LB toggle */}
            <button
              type="button"
              id="btn-toggle-unit"
              onClick={() => setUnit((u) => (u === 'kg' ? 'lb' : 'kg'))}
              className="btn-secondary font-mono-num rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase"
            >
              {unit}
            </button>

            {/* zh-HK / EN toggle */}
            <button
              type="button"
              id="btn-toggle-locale"
              onClick={() => setLocale((l) => (l === 'zh-HK' ? 'en' : 'zh-HK'))}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
            >
              <Globe className="h-3.5 w-3.5 text-[#9aa3b2]" />
              {locale === 'zh-HK' ? 'EN' : '繁中'}
            </button>

            {/* Member Auth / Admin Entry */}
            {user ? (
              <div className="flex items-center gap-1.5">
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">/admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => signOut()}
                  title={user.email}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                >
                  <span className="max-w-[84px] truncate">{user.display_name}</span>
                  <LogOut className="h-3.5 w-3.5 text-[#9aa3b2]" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="btn-open-auth"
                onClick={() => setShowAuthModal(true)}
                className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                <LogIn className="h-3.5 w-3.5" />
                {isZh ? '登入' : 'Sign In'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="mx-auto flex max-w-6xl gap-6 px-4 pb-24 pt-6 md:pb-12">
        {/* Desktop Left Sidebar */}
        <aside className="hidden w-52 shrink-0 md:block">
          <nav className="sticky top-20 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  id={`nav-desktop-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-red-600 text-white'
                      : 'text-[#9aa3b2] hover:bg-[#171b22] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}

            <div className="space-y-1 pt-6">
              <Link
                href="/admin"
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#9aa3b2] hover:bg-white/5 hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {isZh ? '場主審核後台 (/admin)' : 'Admin Review (/admin)'}
              </Link>
              <button
                type="button"
                onClick={() => setShowLegalModal(true)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#6b7485] hover:bg-white/5 hover:text-[#9aa3b2]"
              >
                <Shield className="h-3.5 w-3.5" />
                {isZh ? '私隱與免責聲明' : 'Privacy & Disclaimer'}
              </button>
            </div>
          </nav>
        </aside>

        {/* Active Module Viewport */}
        <main className="min-w-0 flex-1">
          {activeTab === 'train' && (
            <TrainingModule locale={locale} unit={unit} onSyncSbdBest={setSyncedSbd} />
          )}
          {activeTab === 'tools' && (
            <CalculatorsModule locale={locale} unit={unit} syncedSbd={syncedSbd} />
          )}
          {activeTab === 'gyms' && (
            <GymsModule locale={locale} onOpenAuth={() => setShowAuthModal(true)} />
          )}
          {activeTab === 'meets' && (
            <MeetsRecordsModule locale={locale} unit={unit} syncedSbd={syncedSbd} />
          )}

          {/* Subtle Legal Footer */}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4 text-xs text-[#6b7485]">
            <span>© 2026 港力 HKBarbell · Hong Kong Powerlifting Hub</span>
            <button
              type="button"
              onClick={() => setShowLegalModal(true)}
              className="underline-offset-2 hover:text-[#9aa3b2] hover:underline"
            >
              {isZh ? '私隱政策（香港 PDPO）與免責聲明' : 'Privacy Policy (HK PDPO) & Disclaimer'}
            </button>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom 4-Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0d0f12]/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-mobile-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium ${
                  isActive ? 'text-red-500' : 'text-[#9aa3b2]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* HK PDPO Privacy & Disclaimer Modal */}
      {showLegalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="surface-card max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-white">
                <Shield className="h-4 w-4 text-emerald-400" />
                <h2>{isZh ? '私隱政策（香港 PDPO）與免責聲明' : 'Privacy Policy (HK PDPO) & Disclaimer'}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowLegalModal(false)}
                className="rounded p-1 text-[#9aa3b2] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-[#c7cfdc]">
              <div>
                <h3 className="font-bold text-white">
                  {isZh ? '1. 個人資料私隱聲明（香港《個人資料（私隱）條例》PDPO）' : '1. Privacy Notice (Hong Kong PDPO)'}
                </h3>
                <p className="mt-1 text-[#9aa3b2]">
                  {isZh
                    ? '本 MVP 版本之訓練日誌、自訂動作、收藏場地及評分紀錄均優先儲存於閣下裝置之本地瀏覽器（localStorage），我們不會在未經同意下向第三方出售或轉移任何個人資料。場主提交認證憑證（如商業登記編號或官方 IG）僅作場地真實性核實用途。'
                    : 'Your training logs, custom exercises, favorite gyms, and ratings in this MVP are stored locally on your device (localStorage). We do not sell or share personal data with third parties. Owner verification details are used strictly to verify gym authenticity.'}
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  {isZh ? '2. 訓練與計算工具免責聲明' : '2. Training & Calculator Disclaimer'}
                </h3>
                <p className="mt-1 text-[#9aa3b2]">
                  {isZh
                    ? '本平台提供之 IPF GL Points、DOTS、RPE 推算 1RM、熱身組及試舉策略僅供健力訓練參考，並不構成任何醫療、物理治療或專業運動指導意見。進行大重量訓練前請評估自身狀態並使用安全護槓或尋求合資格教練協助。'
                    : 'IPF GL Points, DOTS, RPE 1RM estimates, warm-ups, and attempt plans are for informational training purposes only and do not constitute medical or professional coaching advice. Always use safeties or qualified spotters when lifting heavy.'}
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  {isZh ? '3. 場地、賽事與紀錄資料準確性' : '3. Third-Party Gym & Federation Info'}
                </h3>
                <p className="mt-1 text-[#9aa3b2]">
                  {isZh
                    ? '香港連鎖及獨立健身室地址、營業時間、鎂粉規定及收費可能隨時調整；賽事日期及香港紀錄請以 HKWPA (IPF) 或各主辦聯盟之官方最新公告為準。'
                    : 'Gym addresses, hours, chalk policies, and fees may change without notice. Always verify official meet dates and national records with HKWPA (IPF) or the respective federation.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowLegalModal(false)}
                className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                {isZh ? '我明白' : 'Got It'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Member Auth Modal */}
      {showAuthModal && <AuthModal locale={locale} onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}
