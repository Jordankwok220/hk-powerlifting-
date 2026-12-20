'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { DICTIONARY, type Locale } from '@hkbarbell/i18n';
import { MapPin, ExternalLink, Search, Plus, X, Check, Star, ShieldCheck, Clock, Heart } from 'lucide-react';
import { CHAIN_LABELS, HK_GYMS, type HkGym, type HkGymChain, type HkRegion } from '@/data/hkData';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuth } from './AuthContext';

interface Props {
  locale: Locale;
}

const RATINGS_STORAGE_KEY = 'hkbarbell_gym_user_ratings_v1';
const PENDING_GYMS_STORAGE_KEY = 'hkbarbell_custom_gyms_v1';
const FAVORITES_STORAGE_KEY = 'hkbarbell_gym_favorites_v1';
const PAGE_SIZE = 24;

export default function GymsModule({ locale }: Props) {
  const { user } = useAuth();
  const t = DICTIONARY[locale];
  const isZh = locale === 'zh-HK';

  const [gyms, setGyms] = useState<HkGym[]>(HK_GYMS);
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [chainFilter, setChainFilter] = useState<'all' | HkGymChain>('all');
  const [region, setRegion] = useState<'all' | HkRegion>('all');
  const [search, setSearch] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [chalkOnly, setChalkOnly] = useState(false);
  const [comboRackOnly, setComboRackOnly] = useState(false);
  const [calibratedOnly, setCalibratedOnly] = useState(false);
  const [open24hOnly, setOpen24hOnly] = useState(false);

  // Owner submission modal + Pending review drawer
  const [showModal, setShowModal] = useState(false);
  const [showPendingDrawer, setShowPendingDrawer] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Form state
  const [newName, setNewName] = useState('');
  const [newChain, setNewChain] = useState<HkGymChain>('independent');
  const [newRegion, setNewRegion] = useState<HkRegion>('kowloon');
  const [newDistrict, setNewDistrict] = useState('');
  const [newMtr, setNewMtr] = useState('');
  const [newDropIn, setNewDropIn] = useState(120);
  const [newProof, setNewProof] = useState('');
  const [newChalk, setNewChalk] = useState(true);
  const [newCombo, setNewCombo] = useState(true);

  useEffect(() => {
    try {
      const savedRatings = localStorage.getItem(RATINGS_STORAGE_KEY);
      if (savedRatings) setUserRatings(JSON.parse(savedRatings));
      const savedFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (savedFavs) setFavorites(JSON.parse(savedFavs));
      const savedCustom = localStorage.getItem(PENDING_GYMS_STORAGE_KEY);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom) as HkGym[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGyms([...parsed, ...HK_GYMS]);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [chainFilter, region, search, verifiedOnly, chalkOnly, comboRackOnly, calibratedOnly, open24hOnly, favoritesOnly]);

  const toggleFavorite = (gymId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(gymId);
      const next = exists ? prev.filter((id) => id !== gymId) : [...prev, gymId];
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      const supabase = getSupabaseClient();
      if (supabase && user && !user.id.startsWith('demo-')) {
        if (exists) {
          supabase.from('gym_favorites').delete().eq('gym_id', gymId).eq('user_id', user.id).then(() => {});
        } else {
          supabase.from('gym_favorites').upsert({ gym_id: gymId, user_id: user.id }).then(() => {});
        }
      }
      flashToast(
        exists
          ? isZh
            ? '已取消收藏此場地'
            : 'Removed from favorites'
          : isZh
            ? '已加入常用場地收藏'
            : 'Saved to favorite gyms',
      );
      return next;
    });
  };

  const flashToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  };

  const persistCustomGyms = (allGyms: HkGym[]) => {
    const builtInIds = new Set(HK_GYMS.map((g) => g.id));
    const customOnly = allGyms.filter((g) => !builtInIds.has(g.id));
    try {
      localStorage.setItem(PENDING_GYMS_STORAGE_KEY, JSON.stringify(customOnly));
    } catch {
      // ignore
    }
  };

  const handleRateGym = (gymId: string, stars: number) => {
    const nextRatings = { ...userRatings, [gymId]: stars };
    setUserRatings(nextRatings);
    try {
      localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(nextRatings));
    } catch {
      // ignore
    }
    const supabase = getSupabaseClient();
    if (supabase && user && !user.id.startsWith('demo-')) {
      supabase
        .from('gym_ratings')
        .upsert({ gym_id: gymId, user_id: user.id, stars, updated_at: new Date().toISOString() })
        .then(() => {});
    }
    flashToast(isZh ? `已為此場地評分：${stars} ★（健力友好度）` : `Rated ${stars} ★ for Powerlifting-Friendliness`);
  };

  const getDisplayRating = (gym: HkGym) => {
    const userVal = userRatings[gym.id];
    if (!userVal) return { avg: gym.ratingAvg, count: gym.ratingCount };
    const total = gym.ratingAvg * gym.ratingCount + userVal;
    const count = gym.ratingCount + 1;
    return { avg: Number((total / count).toFixed(1)), count };
  };

  const pendingGyms = useMemo(() => gyms.filter((g) => g.status === 'pending'), [gyms]);

  const filteredApproved = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gyms
      .filter((g) => {
        if (g.status !== 'approved') return false;
        if (favoritesOnly && !favorites.includes(g.id)) return false;
        if (verifiedOnly && !g.verified) return false;
        if (chainFilter !== 'all' && g.chain !== chainFilter) return false;
        if (region !== 'all' && g.region !== region) return false;
        if (chalkOnly && (!g.verified || !g.allowsDryChalk)) return false;
        if (comboRackOnly && (!g.verified || !g.hasComboRack)) return false;
        if (calibratedOnly && (!g.verified || !g.hasCalibratedPlates)) return false;
        if (open24hOnly && (!g.verified || !g.is24Hours)) return false;
        if (q) {
          const chainName = CHAIN_LABELS[g.chain].zh + ' ' + CHAIN_LABELS[g.chain].en;
          const verifiedEquip = g.verified ? g.equipmentHighlights.join(' ') : '';
          const hay =
            `${g.nameZh} ${g.nameEn} ${chainName} ${g.districtZh} ${g.districtEn} ${g.mtrZh} ${g.mtrEn} ${verifiedEquip}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ra = getDisplayRating(a);
        const rb = getDisplayRating(b);
        if (rb.avg !== ra.avg) return rb.avg - ra.avg;
        return Number(b.verified) - Number(a.verified);
      });
  }, [gyms, userRatings, favorites, favoritesOnly, verifiedOnly, chainFilter, region, search, chalkOnly, comboRackOnly, calibratedOnly, open24hOnly]);

  const visibleGyms = useMemo(
    () => filteredApproved.slice(0, visibleCount),
    [filteredApproved, visibleCount],
  );

  const handleSubmitGym = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDistrict.trim() || !newProof.trim()) return;
    const created: HkGym = {
      id: `owner-${Date.now()}`,
      nameZh: newName.trim(),
      nameEn: newName.trim(),
      chain: newChain,
      region: newRegion,
      districtZh: newDistrict.trim(),
      districtEn: newDistrict.trim(),
      mtrZh: newMtr.trim() || newDistrict.trim(),
      mtrEn: newMtr.trim() || newDistrict.trim(),
      dropInHkd: newDropIn,
      monthlyHkd: 780,
      allowsDryChalk: newChalk,
      hasComboRack: newCombo,
      hasCalibratedPlates: true,
      is24Hours: false,
      ratingAvg: 5.0,
      ratingCount: 1,
      verified: false,
      status: 'pending',
      ownerProof: newProof.trim(),
      equipmentHighlights: [newCombo ? 'Combo Rack' : 'Power Rack', newChalk ? 'Dry Chalk OK' : 'Liquid Chalk'],
      notesZh: '由場主提交上架申請，已附認證資料待管理員核實。',
      notesEn: 'Owner submission awaiting verification.',
      mapsQuery: encodeURIComponent(`${newName.trim()} ${newDistrict.trim()} Hong Kong`),
    };
    const next = [created, ...gyms];
    setGyms(next);
    persistCustomGyms(next);

    // Sync to Supabase if configured & signed in with real Supabase user
    const supabase = getSupabaseClient();
    if (supabase && user && !user.id.startsWith('demo-')) {
      await supabase.from('gyms').insert({
        id: created.id,
        chain: created.chain,
        name_zh: created.nameZh,
        name_en: created.nameEn,
        region: created.region,
        district: created.districtZh,
        mtr_zh: created.mtrZh,
        mtr_en: created.mtrEn,
        drop_in_hkd: created.dropInHkd,
        monthly_hkd: created.monthlyHkd,
        chalk_ok: created.allowsDryChalk,
        combo_rack: created.hasComboRack,
        calibrated_plates: created.hasCalibratedPlates,
        open_24h: created.is24Hours,
        tags: created.equipmentHighlights,
        note_zh: created.notesZh,
        note_en: created.notesEn,
        status: 'pending',
        verified: false,
        submitted_by: user.id,
        owner_proof: created.ownerProof,
      });
    }

    setNewName('');
    setNewDistrict('');
    setNewMtr('');
    setNewProof('');
    setShowModal(false);
    setShowPendingDrawer(true);
    flashToast(
      isZh ? '已提交場主認證申請！管理員可於 /admin 審核上線。' : 'Submitted! Admin can verify & publish at /admin.',
    );
  };

  const handleApproveGym = (id: string) => {
    const next = gyms.map((g) => (g.id === id ? { ...g, status: 'approved' as const, verified: true } : g));
    setGyms(next);
    persistCustomGyms(next);
    flashToast(isZh ? '場地已通過認證並正式上線！' : 'Gym verified and published live!');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{t.gyms.title}</h1>
          <p className="mt-1 text-sm text-[#9aa3b2]">
            {isZh
              ? '按連鎖品牌、健力友好評分與器材篩選；場主需經認證審核方可上架'
              : 'Filter by HK chain brands, powerlifting rating & equipment; owner listings require verification'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {pendingGyms.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPendingDrawer((v) => !v)}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-300"
            >
              <Clock className="h-3.5 w-3.5" />
              {isZh ? `待認證審核 (${pendingGyms.length})` : `Pending Review (${pendingGyms.length})`}
            </button>
          )}
          <button
            type="button"
            id="btn-report-gym"
            onClick={() => setShowModal(true)}
            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            {isZh ? '場主申請上架（需認證）' : 'Owner List Gym (Verified)'}
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300">
          <Check className="h-3.5 w-3.5" />
          {toastMsg}
        </div>
      )}

      {/* Pending Verification Drawer (Owner / Admin Preview) */}
      {showPendingDrawer && pendingGyms.length > 0 && (
        <div className="surface-card space-y-3 rounded-xl border-amber-500/30 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Clock className="h-4 w-4" />
              <span>{isZh ? '待認證審核場地（未認證前不會公開顯示）' : 'Pending Verification Queue'}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPendingDrawer(false)}
              className="text-xs text-[#9aa3b2] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2">
            {pendingGyms.map((pg) => (
              <div
                key={pg.id}
                className="surface-inset flex flex-wrap items-center justify-between gap-2 rounded-lg p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-white">
                    {pg.nameZh}{' '}
                    <span className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      {isZh ? '審核中' : 'Pending'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[#9aa3b2]">
                    {pg.districtZh} · {isZh ? '認證資料' : 'Proof'}: {pg.ownerProof}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleApproveGym(pg.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {isZh ? '核實並上架 (模擬審核)' : 'Verify & Publish'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters Panel */}
      <div className="surface-card space-y-3.5 rounded-xl p-4">
        {/* Chain Quick Tags */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9aa3b2]">
            {isZh ? '快速篩選你 JOIN 咗嘅連鎖健身室 / 獨立鐵館' : 'Quick Filter by Chain / Independent'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: t.common.all },
                { id: 'independent', label: isZh ? CHAIN_LABELS.independent.zh : CHAIN_LABELS.independent.en },
                { id: '247', label: CHAIN_LABELS['247'].zh },
                { id: 'efx24', label: CHAIN_LABELS.efx24.zh },
                { id: 'anytime', label: CHAIN_LABELS.anytime.zh },
                { id: 'pure', label: CHAIN_LABELS.pure.zh },
                { id: 'go24', label: CHAIN_LABELS.go24.zh },
              ] as const
            ).map((c) => {
              const cnt = gyms.filter((g) => g.status === 'approved' && (c.id === 'all' || g.chain === c.id)).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChainFilter(c.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    chainFilter === c.id ? 'bg-red-600 text-white' : 'btn-secondary'
                  }`}
                >
                  {c.label} <span className="font-mono-num opacity-75">({cnt})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7485]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isZh
                ? '搜尋分店、港鐵站、地區或器材（例：24/7、Eleiko、觀塘）'
                : 'Search branch, MTR station, district or rack (e.g. 24/7, Eleiko, Kwun Tong)'
            }
            className="input-iron w-full rounded-lg py-2.5 pl-9 pr-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: t.common.all },
              { id: 'hk-island', label: t.gyms.hkIsland },
              { id: 'kowloon', label: t.gyms.kowloon },
              { id: 'new-territories', label: t.gyms.newTerritories },
              { id: 'islands', label: isZh ? '離島' : 'Islands' },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRegion(r.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                region === r.id ? 'bg-white text-black' : 'btn-secondary'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-white/5 pt-3">
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
              favoritesOnly
                ? 'border-pink-500/60 bg-pink-600/20 text-white'
                : 'border-white/10 bg-[#0f1217] text-[#9aa3b2] hover:text-white'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-pink-500 text-pink-500' : ''}`} />
            {isZh ? `常用收藏 (${favorites.length})` : `Favorites (${favorites.length})`}
          </button>
          <button
            type="button"
            onClick={() => setVerifiedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
              verifiedOnly
                ? 'border-emerald-500/60 bg-emerald-600/20 text-white'
                : 'border-white/10 bg-[#0f1217] text-[#9aa3b2] hover:text-white'
            }`}
          >
            <ShieldCheck className={`h-3.5 w-3.5 ${verifiedOnly ? 'text-emerald-400' : ''}`} />
            {isZh ? '僅限已認證場地' : 'Verified Only'}
          </button>
          {[
            { active: chalkOnly, toggle: () => setChalkOnly((v) => !v), label: t.gyms.chalkOnly },
            { active: comboRackOnly, toggle: () => setComboRackOnly((v) => !v), label: t.gyms.comboRackOnly },
            { active: calibratedOnly, toggle: () => setCalibratedOnly((v) => !v), label: t.gyms.calibratedOnly },
            { active: open24hOnly, toggle: () => setOpen24hOnly((v) => !v), label: t.gyms.open24h },
          ].map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={f.toggle}
              title={isZh ? '僅篩選場主已認證場地' : 'Applies to owner-verified gyms'}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                f.active
                  ? 'border-red-500/60 bg-red-600/20 text-white'
                  : 'border-white/10 bg-[#0f1217] text-[#9aa3b2] hover:text-white'
              }`}
            >
              {f.active && <Check className="h-3 w-3 text-red-400" />}
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9aa3b2]">
        <span>
          {isZh
            ? `顯示 ${visibleGyms.length} / ${filteredApproved.length} 間香港場地`
            : `Showing ${visibleGyms.length} of ${filteredApproved.length} HK gyms`}
        </span>
        <span className="text-[11px] text-[#6b7485]">
          {isZh
            ? '未經場主認證之收費、鎂粉及器材資料不予公開，僅開放健力友好度評分'
            : 'Unverified fees, chalk rules & specs are hidden; community PL-friendly ratings are open'}
        </span>
      </div>

      {/* Approved Gym Cards */}
      {filteredApproved.length === 0 ? (
        <div className="surface-card rounded-xl py-12 text-center text-sm text-[#6b7485]">{t.gyms.noResults}</div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {visibleGyms.map((gym) => {
              const rating = getDisplayRating(gym);
              const myStar = userRatings[gym.id] ?? 0;
              const isFav = favorites.includes(gym.id);
              return (
                <div key={gym.id} className="surface-card flex flex-col justify-between rounded-xl p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white">
                            {isZh ? CHAIN_LABELS[gym.chain].zh : CHAIN_LABELS[gym.chain].en}
                          </span>
                          {gym.verified ? (
                            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                              <ShieldCheck className="h-3 w-3" />
                              {isZh ? '場主已認證' : 'Owner Verified'}
                            </span>
                          ) : (
                            <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-[#6b7485]">
                              {isZh ? '未認證場地' : 'Unverified'}
                            </span>
                          )}
                        </div>
                        <h2 className="text-base font-bold text-white">{isZh ? gym.nameZh : gym.nameEn}</h2>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#9aa3b2]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-red-500" />
                          <span>{isZh ? gym.mtrZh : gym.mtrEn}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(gym.id)}
                          aria-label="Toggle favorite gym"
                          className={`rounded-lg border p-2 transition ${
                            isFav
                              ? 'border-pink-500/50 bg-pink-500/15 text-pink-400'
                              : 'border-white/10 bg-[#0f1217] text-[#9aa3b2] hover:text-white'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isFav ? 'fill-pink-400' : ''}`} />
                        </button>
                        {gym.verified && (
                          <div className="font-mono-num rounded-lg bg-[#0f1217] px-2.5 py-1.5 text-right">
                            <div className="text-[10px] text-[#9aa3b2]">{t.gyms.dropIn}</div>
                            <div className="text-sm font-bold text-white">
                              {gym.dropInHkd > 0 ? `HK$${gym.dropInHkd}` : isZh ? '會員制' : 'Members'}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive Powerlifting-Friendly Rating Bar */}
                    <div className="surface-inset mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="font-semibold text-[#9aa3b2]">
                          {isZh ? '健力友好度' : 'PL Friendly'}:
                        </span>
                        {rating.count > 0 ? (
                          <>
                            <span className="font-mono-num font-bold text-yellow-400">{rating.avg.toFixed(1)} ★</span>
                            <span className="text-[11px] text-[#6b7485]">({rating.count})</span>
                          </>
                        ) : (
                          <span className="text-[11px] text-[#6b7485]">
                            {isZh ? '尚未評分' : 'No ratings yet'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5" aria-label="Rate powerlifting friendliness">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleRateGym(gym.id, star)}
                            className="p-0.5 transition hover:scale-110"
                            title={`${star} ★`}
                          >
                            <Star
                              className={`h-4 w-4 ${
                                star <= (myStar || Math.round(rating.avg))
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-[#6b7485]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Verified Facts Only: Spec Badges & Notes */}
                    {gym.verified && (
                      <>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                              gym.allowsDryChalk
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {gym.allowsDryChalk
                              ? isZh
                                ? '准用乾鎂粉'
                                : 'Dry Chalk OK'
                              : isZh
                                ? '僅限液體鎂粉'
                                : 'Liquid Chalk Only'}
                          </span>
                          {gym.hasComboRack && (
                            <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-400">
                              Combo Rack
                            </span>
                          )}
                          {gym.hasCalibratedPlates && (
                            <span className="rounded bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-400">
                              Calibrated kg
                            </span>
                          )}
                          {gym.is24Hours && (
                            <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                              24H
                            </span>
                          )}
                        </div>

                        {(gym.notesZh || gym.notesEn) && (
                          <p className="mt-3 text-xs leading-relaxed text-[#9aa3b2]">
                            {isZh ? gym.notesZh : gym.notesEn}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                    {gym.verified ? (
                      <span className="font-mono-num text-[#9aa3b2]">
                        {t.gyms.monthly}: <strong className="text-white">~HK${gym.monthlyHkd}</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setNewName(isZh ? gym.nameZh : gym.nameEn);
                          setNewChain(gym.chain);
                          setNewRegion(gym.region);
                          setNewDistrict(gym.districtZh);
                          setNewMtr(gym.mtrZh);
                          setShowModal(true);
                        }}
                        className="text-[11px] text-[#6b7485] underline-offset-2 hover:text-[#9aa3b2] hover:underline"
                      >
                        {isZh ? '你是場主？申請認證公開器材與收費' : 'Owner? Verify to publish specs & fees'}
                      </button>
                    )}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${gym.mapsQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300"
                    >
                      {t.gyms.navigate}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleCount < filteredApproved.length && (
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="btn-secondary rounded-lg px-5 py-2.5 text-xs font-semibold"
              >
                {isZh
                  ? `顯示更多 (+${Math.min(PAGE_SIZE, filteredApproved.length - visibleCount)} 間)`
                  : `Load More (+${Math.min(PAGE_SIZE, filteredApproved.length - visibleCount)})`}
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredApproved.length)}
                className="btn-secondary rounded-lg px-4 py-2.5 text-xs font-semibold text-[#9aa3b2]"
              >
                {isZh ? `顯示全部 (${filteredApproved.length})` : `Show All (${filteredApproved.length})`}
              </button>
            </div>
          )}
        </>
      )}

      {/* Owner Submission + Verification Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="surface-card w-full max-w-md rounded-xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {isZh ? '場主申請上架（認證審核制）' : 'Owner Gym Submission (Verification Required)'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded p-1 text-[#9aa3b2] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              {isZh
                ? '為確保場地資料真實可靠，場主提交後需經核實商業登記（BR）或官方 IG 認證方可公開上線。'
                : 'To keep listings trustworthy, owner submissions stay pending until BR or official IG verification is approved.'}
            </p>
            <form onSubmit={handleSubmitGym} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-[#9aa3b2]">
                  {isZh ? '場地／分店名稱' : 'Gym / Branch Name'}
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="input-iron w-full rounded-lg px-3 py-2 text-sm"
                  placeholder="例：荃灣重鐵健力館"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs text-[#9aa3b2]">{isZh ? '場地類別' : 'Brand / Type'}</label>
                  <select
                    value={newChain}
                    onChange={(e) => setNewChain(e.target.value as HkGymChain)}
                    className="input-iron w-full rounded-lg px-2.5 py-2 text-sm"
                  >
                    {(Object.keys(CHAIN_LABELS) as HkGymChain[]).map((k) => (
                      <option key={k} value={k} className="bg-[#15181e]">
                        {isZh ? CHAIN_LABELS[k].zh : CHAIN_LABELS[k].en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#9aa3b2]">{t.gyms.district}</label>
                  <select
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value as HkRegion)}
                    className="input-iron w-full rounded-lg px-2.5 py-2 text-sm"
                  >
                    <option value="hk-island" className="bg-[#15181e]">
                      {t.gyms.hkIsland}
                    </option>
                    <option value="kowloon" className="bg-[#15181e]">
                      {t.gyms.kowloon}
                    </option>
                    <option value="new-territories" className="bg-[#15181e]">
                      {t.gyms.newTerritories}
                    </option>
                    <option value="islands" className="bg-[#15181e]">
                      {isZh ? '離島' : 'Islands'}
                    </option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs text-[#9aa3b2]">
                    {isZh ? '分區 (例：荃灣)' : 'District'}
                  </label>
                  <input
                    required
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="input-iron w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#9aa3b2]">{t.gyms.dropIn} (HK$)</label>
                  <input
                    type="number"
                    value={newDropIn}
                    onChange={(e) => setNewDropIn(Number(e.target.value))}
                    className="input-iron font-mono-num w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#9aa3b2]">{t.gyms.mtr}</label>
                <input
                  value={newMtr}
                  onChange={(e) => setNewMtr(e.target.value)}
                  className="input-iron w-full rounded-lg px-3 py-2 text-sm"
                  placeholder="荃灣西站 5 分鐘"
                />
              </div>
              <div className="flex gap-4 text-xs text-[#d4dae4]">
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newChalk}
                    onChange={(e) => setNewChalk(e.target.checked)}
                    className="accent-red-600"
                  />
                  {isZh ? '准用乾鎂粉' : 'Dry Chalk OK'}
                </label>
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newCombo}
                    onChange={(e) => setNewCombo(e.target.checked)}
                    className="accent-red-600"
                  />
                  Combo Rack
                </label>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-amber-300">
                  {isZh ? '場主認證憑證（必填：BR 編號 / 官方 IG / 聯絡電話）' : 'Verification Proof (Required: BR / IG / Contact)'}
                </label>
                <input
                  required
                  value={newProof}
                  onChange={(e) => setNewProof(e.target.value)}
                  className="input-iron w-full rounded-lg px-3 py-2 text-sm"
                  placeholder="例：IG @tw_iron_club / BR #12345678"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
                >
                  {t.common.close}
                </button>
                <button type="submit" className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold">
                  {isZh ? '提交認證審核' : 'Submit for Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
