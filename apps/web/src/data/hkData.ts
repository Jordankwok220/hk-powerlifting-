export interface ExerciseDef {
  id: string;
  category: 'squat' | 'bench' | 'deadlift' | 'accessory';
  nameZh: string;
  nameEn: string;
}

export const EXERCISES: ExerciseDef[] = [
  { id: 'comp-squat', category: 'squat', nameZh: '比賽深蹲 (低槓/高槓)', nameEn: 'Competition Squat' },
  { id: 'pause-squat', category: 'squat', nameZh: '停頓深蹲 (Pause Squat)', nameEn: 'Pause Squat' },
  { id: 'comp-bench', category: 'bench', nameZh: '比賽停頓臥推', nameEn: 'Competition Bench Press' },
  { id: 'larsen-press', category: 'bench', nameZh: '拉森臥推 (Larsen Press)', nameEn: 'Larsen Press' },
  { id: 'comp-deadlift', category: 'deadlift', nameZh: '比賽硬舉 (傳統/相撲)', nameEn: 'Competition Deadlift' },
  { id: 'deficit-deadlift', category: 'deadlift', nameZh: '墊高硬舉 (Deficit Deadlift)', nameEn: 'Deficit Deadlift' },
  { id: 'rdl', category: 'accessory', nameZh: '羅馬尼亞硬舉 (RDL)', nameEn: 'Romanian Deadlift' },
];

export interface ProgramTemplate {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  sets: Array<{ exerciseId: string; weightKg: number; reps: number; rpe: number }>;
}

export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: 'peaking-sbd',
    nameZh: '賽前 Peaking 強度日',
    nameEn: 'Meet Peaking Heavy SBD',
    descZh: '模擬比賽開把與 Top Single，配合 Back-off 組數建立信心',
    descEn: 'Comp-style top singles followed by controlled back-off volume',
    sets: [
      { exerciseId: 'comp-squat', weightKg: 185, reps: 1, rpe: 8 },
      { exerciseId: 'comp-squat', weightKg: 160, reps: 3, rpe: 7.5 },
      { exerciseId: 'comp-bench', weightKg: 120, reps: 1, rpe: 8 },
      { exerciseId: 'comp-bench', weightKg: 105, reps: 3, rpe: 7.5 },
    ],
  },
  {
    id: 'candito-hypertrophy',
    nameZh: 'Candito 6-Week 力量累積',
    nameEn: 'Candito 6-Week Strength Block',
    descZh: '經典下肢與臥推漸進負荷，適合賽季前 6 週衝刺',
    descEn: 'Classic linear peaking block for squat, bench and deadlift',
    sets: [
      { exerciseId: 'comp-squat', weightKg: 165, reps: 6, rpe: 8 },
      { exerciseId: 'comp-deadlift', weightKg: 195, reps: 4, rpe: 8 },
      { exerciseId: 'comp-bench', weightKg: 100, reps: 6, rpe: 7.5 },
    ],
  },
  {
    id: 'rts-rpe-intro',
    nameZh: 'RTS RPE 技術與變式日',
    nameEn: 'RTS RPE Technique & Variations',
    descZh: '針對弱點區間（停頓深蹲、拉森臥推）以 RPE 7–8 精準控量',
    descEn: 'Targeted pause & variation work governed by RPE 7-8',
    sets: [
      { exerciseId: 'pause-squat', weightKg: 145, reps: 4, rpe: 7.5 },
      { exerciseId: 'larsen-press', weightKg: 95, reps: 5, rpe: 8 },
      { exerciseId: 'deficit-deadlift', weightKg: 175, reps: 4, rpe: 7.5 },
    ],
  },
];

import { HK_247_BRANCHES } from './hk247Branches';

export type HkRegion = 'hk-island' | 'kowloon' | 'new-territories' | 'islands';
export type HkGymChain = 'independent' | '247' | 'anytime' | 'efx24' | 'pure' | 'go24';

export interface HkGym {
  id: string;
  nameZh: string;
  nameEn: string;
  chain: HkGymChain;
  region: HkRegion;
  districtZh: string;
  districtEn: string;
  mtrZh: string;
  mtrEn: string;
  dropInHkd: number;
  monthlyHkd: number;
  allowsDryChalk: boolean;
  hasComboRack: boolean;
  hasCalibratedPlates: boolean;
  is24Hours: boolean;
  ratingAvg: number;
  ratingCount: number;
  verified: boolean;
  status: 'approved' | 'pending';
  ownerProof?: string;
  equipmentHighlights: string[];
  notesZh: string;
  notesEn: string;
  mapsQuery: string;
}

export const CHAIN_LABELS: Record<HkGymChain, { zh: string; en: string }> = {
  independent: { zh: '獨立鐵館', en: 'Independent' },
  '247': { zh: '24/7 Fitness', en: '24/7 Fitness' },
  efx24: { zh: 'EFX24', en: 'EFX24' },
  anytime: { zh: 'Anytime Fitness', en: 'Anytime Fitness' },
  pure: { zh: 'Pure Fitness', en: 'Pure Fitness' },
  go24: { zh: 'Go24 Fitness', en: 'Go24 Fitness' },
};

type ChainBranchTuple = [
  id: string,
  chain: HkGymChain,
  region: HkRegion,
  districtZh: string,
  districtEn: string,
  branchZh: string,
  branchEn: string,
  mtrZh: string,
  mtrEn: string,
  ratingAvg: number,
  ratingCount: number,
];

const CHAIN_DEFAULTS: Record<
  Exclude<HkGymChain, 'independent'>,
  {
    prefixZh: string;
    prefixEn: string;
    dropInHkd: number;
    monthlyHkd: number;
    is24Hours: boolean;
    hasComboRack: boolean;
    hasCalibratedPlates: boolean;
    tags: string[];
    noteZh: string;
    noteEn: string;
  }
> = {
  pure: {
    prefixZh: 'Pure Fitness',
    prefixEn: 'Pure Fitness',
    dropInHkd: 350,
    monthlyHkd: 1350,
    is24Hours: false,
    hasComboRack: true,
    hasCalibratedPlates: true,
    tags: ['Eleiko Bars', 'Olympic Platforms', 'Liquid Chalk Only'],
    noteZh: '連鎖場中器材最頂級，配備 Eleiko 槓及舉重台；僅限液體鎂粉。',
    noteEn: 'Top-tier Eleiko bars & lifting platforms; liquid chalk only.',
  },
  go24: {
    prefixZh: 'GO24 Fitness',
    prefixEn: 'GO24 Fitness',
    dropInHkd: 0,
    monthlyHkd: 548,
    is24Hours: true,
    hasComboRack: false,
    hasCalibratedPlates: false,
    tags: ['Power Racks', 'Deadlift Zone', 'No Contract 24H'],
    noteZh: '免簽長約 24 小時開放，深蹲架及自由重量區寬敞；僅限液體鎂粉。',
    noteEn: 'No-contract 24H gym with solid power racks & free-weight zone; liquid chalk only.',
  },
  anytime: {
    prefixZh: 'Anytime Fitness',
    prefixEn: 'Anytime Fitness',
    dropInHkd: 0,
    monthlyHkd: 580,
    is24Hours: true,
    hasComboRack: false,
    hasCalibratedPlates: false,
    tags: ['Hammer Strength Racks', '24H Global Access', 'Liquid Chalk Only'],
    noteZh: '全球通行 24 小時連鎖，設有標準深蹲架及 20kg 直槓；重硬舉建議用緩衝墊。',
    noteEn: '24H global chain with standard power racks & 20kg bars; use crash pads for heavy pulls.',
  },
  '247': {
    prefixZh: '24/7 Fitness',
    prefixEn: '24/7 Fitness',
    dropInHkd: 0,
    monthlyHkd: 550,
    is24Hours: true,
    hasComboRack: false,
    hasCalibratedPlates: false,
    tags: [],
    noteZh: '',
    noteEn: '',
  },
  efx24: {
    prefixZh: 'EFX24',
    prefixEn: 'EFX24',
    dropInHkd: 0,
    monthlyHkd: 0,
    is24Hours: false,
    hasComboRack: false,
    hasCalibratedPlates: false,
    tags: [],
    noteZh: '',
    noteEn: '',
  },
};

const CHAIN_BRANCH_TUPLES: ChainBranchTuple[] = [
  // === EFX24 (19 HK branches) ===
  ['efx24-wan-chai', 'efx24', 'hk-island', '灣仔', 'Wan Chai', '灣仔（英皇集團中心）', 'Wan Chai (Emperor Group Centre)', '灣仔軒尼詩道288號英皇集團中心2樓', '2/F, Emperor Group Centre, 288 Hennessy Rd, Wan Chai', 0, 0],
  ['efx24-aberdeen', 'efx24', 'hk-island', '香港仔', 'Aberdeen', '香港仔（利港中心）', 'Aberdeen (Port Centre)', '香港仔成都道38號利港中心3樓302號鋪', 'Shop 302, 3/F, Port Centre, 38 Chengtu Rd, Aberdeen', 0, 0],
  ['efx24-siu-sai-wan', 'efx24', 'hk-island', '小西灣', 'Siu Sai Wan', '小西灣（藍灣半島）', 'Siu Sai Wan (Island Resort Mall)', '小西灣道28號藍灣廣場1樓102A號舖', 'Shop 102A, 1/F, Island Resort Mall, 28 Siu Sai Wan Rd', 0, 0],
  ['efx24-kwun-tong', 'efx24', 'kowloon', '觀塘', 'Kwun Tong', '觀塘（觀塘站）', 'Kwun Tong (OPC)', '觀塘道414號1亞太中心25樓全層', '25/F, One Pacific Centre, 414 Kwun Tong Rd', 0, 0],
  ['efx24-kowloon-bay', 'efx24', 'kowloon', '九龍灣', 'Kowloon Bay', '九龍灣（德福廣場）', 'Kowloon Bay (Telford Plaza II)', '九龍灣德福廣場2期7樓', '7/F, Telford Plaza II, Kowloon Bay', 0, 0],
  ['efx24-cheung-sha-wan', 'efx24', 'kowloon', '長沙灣', 'Cheung Sha Wan', '長沙灣（長沙灣站）', 'Cheung Sha Wan (The Haddon)', '長沙灣東京街28號瑜悦1樓及2樓全層', '1/F-2/F, 28 Tonkin St, Cheung Sha Wan', 0, 0],
  ['efx24-san-po-kong', 'efx24', 'kowloon', '新蒲崗', 'San Po Kong', '新蒲崗（鑽石山站）', 'San Po Kong (The Burrow)', '新蒲崗彩虹道212號The BURROW 10樓全層', '10/F, The Burrow, 212 Choi Hung Rd, San Po Kong', 0, 0],
  ['efx24-tai-kok-tsui', 'efx24', 'kowloon', '大角咀', 'Tai Kok Tsui', '大角咀（奧運站）', 'Tai Kok Tsui (Olympic)', '大角咀杉樹街23號利．晴坊23 一樓全層', '1/F, 23 Pine St, Tai Kok Tsui', 0, 0],
  ['efx24-fanling', 'efx24', 'new-territories', '粉嶺', 'Fanling', '粉嶺（粉嶺站）', 'Fanling (Fanling Centre)', '粉嶺新運路33號粉嶺中心地下1號舖', 'Shop 1, G/F, Fanling Centre, 33 San Wan Rd, Fanling', 0, 0],
  ['efx24-lohas-park', 'efx24', 'new-territories', '將軍澳', 'Tseung Kwan O', '將軍澳（康城站）', 'LOHAS Park (The LOHAS)', '將軍澳日出康城商場康城4樓416號舖', 'Shop 416, 4/F, The LOHAS, Tseung Kwan O', 0, 0],
  ['efx24-sha-tin', 'efx24', 'new-territories', '沙田', 'Sha Tin', '沙田（新城市廣場）', 'Sha Tin (New Town Plaza)', '沙田新城市廣場一期LB07舖', 'Shop LB07, New Town Plaza Phase 1, Sha Tin', 0, 0],
  ['efx24-shek-mun', 'efx24', 'new-territories', '石門', 'Shek Mun', '石門（石門站）', 'Shek Mun (Enterprise Square)', '石門安麗街11號企業中心A座7樓', '7/F, Tower A, Enterprise Centre, 11 On Lai St, Shek Mun', 0, 0],
  ['efx24-sai-sha', 'efx24', 'new-territories', '西沙', 'Sai Sha', '西沙（GO PARK）', 'Sai Sha (GO PARK)', '西沙海映路9號GO PARK 105號舖', 'Shop 105, GO PARK, 9 Hoi Ying Rd, Sai Sha', 0, 0],
  ['efx24-ma-on-shan', 'efx24', 'new-territories', '馬鞍山', 'Ma On Shan', '馬鞍山（新港城中心）', 'Ma On Shan (MOSTown)', '馬鞍山鞍祿街18號新港城中心4期地下G2舖', 'Shop G2, G/F, MOSTown Phase 4, 18 On Luk St, Ma On Shan', 0, 0],
  ['efx24-tai-wai', 'efx24', 'new-territories', '大圍', 'Tai Wai', '大圍（圍方）', 'Tai Wai (The Wai)', '大圍車公廟路18號圍方2樓201號舖', 'Shop 201, 2/F, The Wai, 18 Che Kung Miu Rd, Tai Wai', 0, 0],
  ['efx24-tuen-mun-plaza', 'efx24', 'new-territories', '屯門', 'Tuen Mun', '屯門（屯門市廣場）', 'Tuen Mun (tmtplaza)', '屯門市廣場一期2樓2219號舖', 'Shop 2219, 2/F, tmtplaza Phase 1, Tuen Mun', 0, 0],
  ['efx24-tuen-mun-lung-mun', 'efx24', 'new-territories', '屯門', 'Tuen Mun', '屯門（龍門站）', 'Tuen Mun (The Esplanade)', '屯門業旺路101號弦坊地下G01號舖', 'Shop G01, G/F, The Esplanade, 101 Yip Wong Rd, Tuen Mun', 0, 0],
  ['efx24-tsuen-wan', 'efx24', 'new-territories', '荃灣', 'Tsuen Wan', '荃灣（千色匯）', 'Tsuen Wan (KOLOUR)', '荃灣千色匯1期4樓4B舖', 'Shop 4B, 4/F, KOLOUR Tsuen Wan I', 0, 0],
  ['efx24-yuen-long', 'efx24', 'new-territories', '元朗', 'Yuen Long', '元朗（YOHO MALL I）', 'Yuen Long (YOHO MALL I)', '元朗YOHO Mall I 2樓2042A舖', 'Shop 2042A, 2/F, YOHO MALL I, Yuen Long', 0, 0],

  // === PURE FITNESS (10 branches) ===
  ['pure-lkf', 'pure', 'hk-island', '中環', 'Central', '蘭桂坊加州大廈', 'California Tower LKF', '中環站 D2 出口 4 分鐘', 'Central MTR D2 (4m)', 4.5, 48],
  ['pure-ifc', 'pure', 'hk-island', '中環', 'Central', 'IFC Mall 國際金融中心', 'IFC Mall', '香港站 F 出口 2 分鐘', 'Hong Kong MTR F (2m)', 4.4, 52],
  ['pure-icbc', 'pure', 'hk-island', '中環', 'Central', '花園道三號冠君大廈', 'ICBC Tower', '金鐘站 B 出口 5 分鐘', 'Admiralty MTR B (5m)', 4.3, 34],
  ['pure-soho', 'pure', 'hk-island', '中環', 'Central', '荷李活道建業榮基中心', 'Kinwick Centre Soho', '中環站 D2 出口 6 分鐘', 'Central MTR D2 (6m)', 4.2, 29],
  ['pure-wanchai', 'pure', 'hk-island', '灣仔', 'Wan Chai', 'One Hennessy', 'One Hennessy', '灣仔站 B1 出口 4 分鐘', 'Wan Chai MTR B1 (4m)', 4.4, 37],
  ['pure-cwb', 'pure', 'hk-island', '銅鑼灣', 'Causeway Bay', '利舞臺廣場', 'Lee Theatre Plaza', '銅鑼灣站 A 出口 2 分鐘', 'Causeway Bay MTR A (2m)', 4.3, 41],
  ['pure-taikoo', 'pure', 'hk-island', '鰂魚涌', 'Quarry Bay', '太古坊一座', 'One Taikoo Place', '鰂魚涌站 A 出口 4 分鐘', 'Quarry Bay MTR A (4m)', 4.6, 44],
  ['pure-k11', 'pure', 'kowloon', '尖沙咀', 'Tsim Sha Tsui', 'K11 MUSEA', 'K11 MUSEA', '尖東站 J 出口 2 分鐘', 'East TST MTR J (2m)', 4.5, 58],
  ['pure-lp', 'pure', 'kowloon', '旺角', 'Mong Kok', '朗豪坊辦公大樓', 'Langham Place', '旺角站 C3 出口 2 分鐘', 'Mong Kok MTR C3 (2m)', 4.4, 63],
  ['pure-kt', 'pure', 'kowloon', '觀塘', 'Kwun Tong', '宏利廣場', 'Manulife Place', '觀塘站 B1 出口 5 分鐘', 'Kwun Tong MTR B1 (5m)', 4.5, 39],

  // === GO24 FITNESS & ONYX BY GO24 (13 branches) ===
  ['go24-onyx-c', 'go24', 'hk-island', '中環', 'Central', 'ONYX 中環', 'ONYX Central', '中環站 C 出口 3 分鐘', 'Central MTR C (3m)', 4.3, 28],
  ['go24-onyx-adm', 'go24', 'hk-island', '金鐘', 'Admiralty', 'ONYX 金鐘', 'ONYX Admiralty', '金鐘站 C1 出口 4 分鐘', 'Admiralty MTR C1 (4m)', 4.3, 24],
  ['go24-onyx-wc', 'go24', 'hk-island', '灣仔', 'Wan Chai', 'ONYX 灣仔', 'ONYX Wan Chai', '灣仔站 A3 出口 4 分鐘', 'Wan Chai MTR A3 (4m)', 4.2, 22],
  ['go24-onyx-tp', 'go24', 'hk-island', '太古坊', 'Quarry Bay', 'ONYX 太古坊', 'ONYX Taikoo Place', '鰂魚涌站 A 出口 5 分鐘', 'Quarry Bay MTR A (5m)', 4.3, 26],
  ['go24-ktown', 'go24', 'hk-island', '堅尼地城', 'Kennedy Town', '堅尼地城旗艦店', 'Kennedy Town Flagship', '堅尼地城站 B 出口 3 分鐘', 'Kennedy Town MTR B (3m)', 4.2, 35],
  ['go24-fh', 'go24', 'hk-island', '炮台山', 'Fortress Hill', '炮台山分店', 'Fortress Hill', '炮台山站 A 出口 3 分鐘', 'Fortress Hill MTR A (3m)', 4.0, 21],
  ['go24-np', 'go24', 'hk-island', '北角', 'North Point', '北角分店', 'North Point', '北角站 B1 出口 3 分鐘', 'North Point MTR B1 (3m)', 4.1, 25],
  ['go24-skw', 'go24', 'hk-island', '筲箕灣', 'Shau Kei Wan', '筲箕灣分店', 'Shau Kei Wan', '筲箕灣站 A3 出口 4 分鐘', 'Shau Kei Wan MTR A3 (4m)', 3.9, 19],
  ['go24-mk', 'go24', 'kowloon', '旺角', 'Mong Kok', '旺角分店', 'Mong Kok', '旺角站 E2 出口 4 分鐘', 'Mong Kok MTR E2 (4m)', 4.1, 38],
  ['go24-lck', 'go24', 'kowloon', '荔枝角', 'Lai Chi Kok', '荔枝角分店', 'Lai Chi Kok', '荔枝角站 D2 出口 3 分鐘', 'Lai Chi Kok MTR D2 (3m)', 4.2, 31],
  ['go24-wts', 'go24', 'kowloon', '黃大仙', 'Wong Tai Sin', '黃大仙分店', 'Wong Tai Sin', '黃大仙站 D2 出口 4 分鐘', 'Wong Tai Sin MTR D2 (4m)', 4.0, 27],
  ['go24-tw', 'go24', 'new-territories', '荃灣', 'Tsuen Wan', '荃灣南豐中心分店', 'Tsuen Wan', '荃灣站 A 出口 3 分鐘', 'Tsuen Wan MTR A (3m)', 4.1, 33],
  ['go24-yl', 'go24', 'new-territories', '元朗', 'Yuen Long', '元朗分店', 'Yuen Long', '朗屏站 B2 出口 5 分鐘', 'Long Ping MTR B2 (5m)', 4.0, 29],

  // === ANYTIME FITNESS (21 branches) ===
  ['af-cwb', 'anytime', 'hk-island', '銅鑼灣', 'Causeway Bay', '銅鑼灣分店', 'Causeway Bay', '銅鑼灣站 C 出口 4 分鐘', 'Causeway Bay MTR C (4m)', 3.9, 31],
  ['af-wc', 'anytime', 'hk-island', '灣仔', 'Wan Chai', '灣仔分店', 'Wan Chai', '灣仔站 A3 出口 4 分鐘', 'Wan Chai MTR A3 (4m)', 3.8, 25],
  ['af-syp', 'anytime', 'hk-island', '西營盤', 'Sai Ying Pun', '西營盤分店', 'Sai Ying Pun', '西營盤站 B2 出口 3 分鐘', 'Sai Ying Pun MTR B2 (3m)', 3.9, 22],
  ['af-np', 'anytime', 'hk-island', '北角', 'North Point', '北角分店', 'North Point', '北角站 B4 出口 4 分鐘', 'North Point MTR B4 (4m)', 3.8, 19],
  ['af-tst', 'anytime', 'kowloon', '尖沙咀', 'Tsim Sha Tsui', '尖沙咀分店', 'Tsim Sha Tsui', '尖沙咀站 B2 出口 4 分鐘', 'TST MTR B2 (4m)', 3.9, 28],
  ['af-mk', 'anytime', 'kowloon', '旺角', 'Mong Kok', '旺角分店', 'Mong Kok', '旺角站 D3 出口 4 分鐘', 'Mong Kok MTR D3 (4m)', 3.8, 30],
  ['af-lck', 'anytime', 'kowloon', '荔枝角', 'Lai Chi Kok', '荔枝角 D2 Place', 'Lai Chi Kok', '荔枝角站 D2 出口 2 分鐘', 'Lai Chi Kok MTR D2 (2m)', 4.1, 27],
  ['af-kt', 'anytime', 'kowloon', '觀塘', 'Kwun Tong', '觀塘分店', 'Kwun Tong', '觀塘站 B2 出口 5 分鐘', 'Kwun Tong MTR B2 (5m)', 4.0, 26],
  ['af-tko-pc', 'anytime', 'new-territories', '將軍澳', 'Tseung Kwan O', '將軍澳中心', 'Park Central TKO', '將軍澳站 B1 出口 3 分鐘', 'TKO MTR B1 (3m)', 4.0, 34],
  ['af-tko-kl', 'anytime', 'new-territories', '寶琳', 'Po Lam', '景林商場', 'King Lam Po Lam', '寶琳站 B1 出口 5 分鐘', 'Po Lam MTR B1 (5m)', 3.9, 21],
  ['af-kf', 'anytime', 'new-territories', '葵芳', 'Kwai Fong', '恆景商場', 'Hang King Kwai Fong', '葵芳站 C 出口 4 分鐘', 'Kwai Fong MTR C (4m)', 3.9, 23],
  ['af-kh', 'anytime', 'new-territories', '葵興', 'Kwai Hing', 'Life@KCC', 'Life@KCC Kwai Hing', '葵興站 E 出口 3 分鐘', 'Kwai Hing MTR E (3m)', 4.1, 29],
  ['af-oy', 'anytime', 'new-territories', '葵涌', 'Kwai Chung', '安蔭商場', 'On Yam Kwai Chung', '大窩口站轉乘 8 分鐘', 'Near Kwai Chung', 3.8, 17],
  ['af-tw-p', 'anytime', 'new-territories', '荃灣', 'Tsuen Wan', '悅來坊 Panda Place', 'Panda Place Tsuen Wan', '大窩口站 B 出口 5 分鐘', 'Tai Wo Hau MTR B (5m)', 4.0, 32],
  ['af-tw-hw', 'anytime', 'new-territories', '荃灣', 'Tsuen Wan', '享和街分店', 'Heung Wo St Tsuen Wan', '荃灣站 A 出口 6 分鐘', 'Tsuen Wan MTR A (6m)', 3.9, 24],
  ['af-ty', 'anytime', 'new-territories', '青衣', 'Tsing Yi', '長發廣場', 'Cheung Fat Tsing Yi', '青衣站 A1 出口 6 分鐘', 'Tsing Yi MTR A1 (6m)', 3.8, 20],
  ['af-ft', 'anytime', 'new-territories', '火炭', 'Fo Tan', '銀禧薈 Shatin Galleria', 'Fo Tan Galleria', '火炭站 C 出口 3 分鐘', 'Fo Tan MTR C (3m)', 4.0, 25],
  ['af-mos-yo', 'anytime', 'new-territories', '馬鞍山', 'Ma On Shan', '耀安商場', 'Yiu On Ma On Shan', '恆安站 C 出口 4 分鐘', 'Heng On MTR C (4m)', 3.9, 18],
  ['af-mos-ho', 'anytime', 'new-territories', '馬鞍山', 'Ma On Shan', '恆安商場', 'Heng On Ma On Shan', '恆安站 A 出口 3 分鐘', 'Heng On MTR A (3m)', 4.1, 31],
  ['af-tm-lk', 'anytime', 'new-territories', '屯門', 'Tuen Mun', '良景廣場', 'Leung King Tuen Mun', '良景輕鐵站 2 分鐘', 'Leung King LRT (2m)', 3.9, 22],
  ['af-tm-h', 'anytime', 'new-territories', '屯門', 'Tuen Mun', 'H.A.N.D.S 愛定商場', 'H.A.N.D.S Tuen Mun', '安定輕鐵站 2 分鐘', 'On Ting LRT (2m)', 4.0, 26],
  ['af-tsw', 'anytime', 'new-territories', '天水圍', 'Tin Shui Wai', '嘉湖樂湖居', 'Kingswood TSW', '銀座輕鐵站 4 分鐘', 'Ginza LRT (4m)', 3.8, 19],
];

const INDEPENDENT_GYMS: HkGym[] = [
  {
    id: 'kwun-tong-iron',
    nameZh: '觀塘工廈鐵館 (KT Iron Lab)',
    nameEn: 'KT Iron Lab (Kwun Tong)',
    chain: 'independent',
    region: 'kowloon',
    districtZh: '觀塘',
    districtEn: 'Kwun Tong',
    mtrZh: '觀塘站 B2 出口 6 分鐘',
    mtrEn: 'Kwun Tong MTR Exit B2 (6 min)',
    dropInHkd: 0,
    monthlyHkd: 0,
    allowsDryChalk: false,
    hasComboRack: false,
    hasCalibratedPlates: false,
    is24Hours: false,
    ratingAvg: 0,
    ratingCount: 0,
    verified: false,
    status: 'approved',
    equipmentHighlights: [],
    notesZh: '',
    notesEn: '',
    mapsQuery: 'Kwun+Tong+Powerlifting+Gym+Hong+Kong',
  },
  {
    id: 'mong-kok-barbell',
    nameZh: '旺角健力基地 (MK Barbell Club)',
    nameEn: 'MK Barbell Club (Mong Kok)',
    chain: 'independent',
    region: 'kowloon',
    districtZh: '旺角',
    districtEn: 'Mong Kok',
    mtrZh: '旺角站 E1 出口 4 分鐘',
    mtrEn: 'Mong Kok MTR Exit E1 (4 min)',
    dropInHkd: 0,
    monthlyHkd: 0,
    allowsDryChalk: false,
    hasComboRack: false,
    hasCalibratedPlates: false,
    is24Hours: false,
    ratingAvg: 0,
    ratingCount: 0,
    verified: false,
    status: 'approved',
    equipmentHighlights: [],
    notesZh: '',
    notesEn: '',
    mapsQuery: 'Mong+Kok+Powerlifting+Gym+Hong+Kong',
  },
  {
    id: 'kwai-chung-strength',
    nameZh: '葵涌力量工場 (KC Strength Warehouse)',
    nameEn: 'KC Strength Warehouse (Kwai Chung)',
    chain: 'independent',
    region: 'new-territories',
    districtZh: '葵涌',
    districtEn: 'Kwai Chung',
    mtrZh: '葵興站 A 出口 8 分鐘',
    mtrEn: 'Kwai Hing MTR Exit A (8 min)',
    dropInHkd: 0,
    monthlyHkd: 0,
    allowsDryChalk: false,
    hasComboRack: false,
    hasCalibratedPlates: false,
    is24Hours: false,
    ratingAvg: 0,
    ratingCount: 0,
    verified: false,
    status: 'approved',
    equipmentHighlights: [],
    notesZh: '',
    notesEn: '',
    mapsQuery: 'Kwai+Chung+Powerlifting+Gym+Hong+Kong',
  },
  {
    id: 'chai-wan-iron',
    nameZh: '柴灣重鐵倉庫 (Eastside Powerhouse)',
    nameEn: 'Eastside Powerhouse (Chai Wan)',
    chain: 'independent',
    region: 'hk-island',
    districtZh: '柴灣',
    districtEn: 'Chai Wan',
    mtrZh: '柴灣站 C 出口 5 分鐘',
    mtrEn: 'Chai Wan MTR Exit C (5 min)',
    dropInHkd: 0,
    monthlyHkd: 0,
    allowsDryChalk: false,
    hasComboRack: false,
    hasCalibratedPlates: false,
    is24Hours: false,
    ratingAvg: 0,
    ratingCount: 0,
    verified: false,
    status: 'approved',
    equipmentHighlights: [],
    notesZh: '',
    notesEn: '',
    mapsQuery: 'Chai+Wan+Strength+Gym+Hong+Kong',
  },
];

export const HK_GYMS: HkGym[] = [
  ...INDEPENDENT_GYMS,
  ...CHAIN_BRANCH_TUPLES.map(([id, chain, region, districtZh, districtEn, branchZh, branchEn, mtrZh, mtrEn]) => {
    const cfg = CHAIN_DEFAULTS[chain as Exclude<HkGymChain, 'independent'>];
    return {
      id,
      nameZh: `${cfg.prefixZh}（${branchZh}）`,
      nameEn: `${cfg.prefixEn} (${branchEn})`,
      chain,
      region,
      districtZh,
      districtEn,
      mtrZh,
      mtrEn,
      dropInHkd: 0,
      monthlyHkd: 0,
      allowsDryChalk: false,
      hasComboRack: false,
      hasCalibratedPlates: false,
      is24Hours: false,
      ratingAvg: 0,
      ratingCount: 0,
      verified: false,
      status: 'approved' as const,
      equipmentHighlights: [],
      notesZh: '',
      notesEn: '',
      mapsQuery: encodeURIComponent(`${cfg.prefixEn} ${branchEn} Hong Kong`),
    };
  }),
  ...HK_247_BRANCHES.map(([nameZh, region, addressZh], idx) => {
    return {
      id: `247-hk-${idx + 1}`,
      nameZh: `24/7 Fitness（${nameZh}）`,
      nameEn: `24/7 Fitness (${nameZh})`,
      chain: '247' as const,
      region,
      districtZh: nameZh,
      districtEn: nameZh,
      mtrZh: addressZh,
      mtrEn: addressZh,
      dropInHkd: 0,
      monthlyHkd: 0,
      allowsDryChalk: false,
      hasComboRack: false,
      hasCalibratedPlates: false,
      is24Hours: false,
      ratingAvg: 0,
      ratingCount: 0,
      verified: false,
      status: 'approved' as const,
      equipmentHighlights: [],
      notesZh: '',
      notesEn: '',
      mapsQuery: encodeURIComponent(`24/7 Fitness ${nameZh} ${addressZh}`),
    };
  }),
];

export interface HkCompetition {
  id: string;
  federation: 'HKWPA (IPF)' | 'HKPF' | 'WRPF HK' | 'GPC HK';
  nameZh: string;
  nameEn: string;
  date: string; // YYYY-MM-DD
  regDeadline: string;
  venueZh: string;
  venueEn: string;
  divisionInfoZh: string;
  divisionInfoEn: string;
}

export const HK_COMPETITIONS: HkCompetition[] = [
  {
    id: 'hkwpa-2027-spring',
    federation: 'HKWPA (IPF)',
    nameZh: '2027 香港無裝備健力錦標賽',
    nameEn: '2027 HKWPA Classic Powerlifting Championships',
    date: '2027-02-21',
    regDeadline: '2027-01-20',
    venueZh: '九龍公園體育館（暫定）',
    venueEn: 'Kowloon Park Sports Centre (TBC)',
    divisionInfoZh: 'IPF 2小時秤重 · 男子/女子公開組、青年組、元老組',
    divisionInfoEn: 'IPF 2-hr weigh-in · Sub-Jr, Jr, Open & Masters',
  },
  {
    id: 'wrpf-hk-open-2027',
    federation: 'WRPF HK',
    nameZh: 'WRPF 香港公開賽 2027',
    nameEn: 'WRPF Hong Kong Open 2027',
    date: '2027-04-11',
    regDeadline: '2027-03-10',
    venueZh: '觀塘海濱活動空間',
    venueEn: 'Kwun Tong Waterfront Event Space',
    divisionInfoZh: '24小時提前秤重 · Raw / Wraps · 硬舉專用槓',
    divisionInfoEn: '24-hr weigh-in · Raw & Wraps · Deadlift Bar',
  },
  {
    id: 'hkwpa-bench-2027',
    federation: 'HKWPA (IPF)',
    nameZh: '2027 香港單項臥推邀請賽',
    nameEn: '2027 HKWPA Classic Bench Press Invitational',
    date: '2027-05-30',
    regDeadline: '2027-04-30',
    venueZh: '荔枝角公園體育館',
    venueEn: 'Lai Chi Kok Park Sports Centre',
    divisionInfoZh: 'IPF 單項臥推規則（手肘深度新規適用）',
    divisionInfoEn: 'IPF Bench Press rules (updated elbow depth standard)',
  },
  {
    id: 'hkpf-summer-bash-2027',
    federation: 'HKPF',
    nameZh: '2027 香港新手健力體驗賽',
    nameEn: '2027 HK Novice Powerlifting Meet',
    date: '2027-06-27',
    regDeadline: '2027-05-25',
    venueZh: '葵涌工業大廈力量場館',
    venueEn: 'Kwai Chung Strength Venue',
    divisionInfoZh: '歡迎首次參賽舉手 · 提供賽前規則講解',
    divisionInfoEn: 'First-timer friendly · Pre-meet rules briefing included',
  },
];

export interface HkRecordRow {
  federation: 'HKWPA (IPF)';
  gender: 'male' | 'female';
  weightClass: string;
  squatKg: number;
  benchKg: number;
  deadliftKg: number;
  totalKg: number;
}

// Representative benchmark records for Hong Kong Classic Open division (kg)
export const HK_RECORDS: HkRecordRow[] = [
  { federation: 'HKWPA (IPF)', gender: 'male', weightClass: '59', squatKg: 195, benchKg: 135, deadliftKg: 235, totalKg: 545 },
  { federation: 'HKWPA (IPF)', gender: 'male', weightClass: '66', squatKg: 230, benchKg: 155, deadliftKg: 265, totalKg: 625 },
  { federation: 'HKWPA (IPF)', gender: 'male', weightClass: '74', squatKg: 255, benchKg: 172.5, deadliftKg: 290, totalKg: 695 },
  { federation: 'HKWPA (IPF)', gender: 'male', weightClass: '83', squatKg: 277.5, benchKg: 185, deadliftKg: 310, totalKg: 750 },
  { federation: 'HKWPA (IPF)', gender: 'male', weightClass: '93', squatKg: 295, benchKg: 197.5, deadliftKg: 325, totalKg: 790 },
  { federation: 'HKWPA (IPF)', gender: 'male', weightClass: '105', squatKg: 310, benchKg: 210, deadliftKg: 340, totalKg: 830 },
  { federation: 'HKWPA (IPF)', gender: 'female', weightClass: '47', squatKg: 127.5, benchKg: 77.5, deadliftKg: 157.5, totalKg: 350 },
  { federation: 'HKWPA (IPF)', gender: 'female', weightClass: '52', squatKg: 142.5, benchKg: 87.5, deadliftKg: 172.5, totalKg: 390 },
  { federation: 'HKWPA (IPF)', gender: 'female', weightClass: '57', squatKg: 155, benchKg: 95, deadliftKg: 185, totalKg: 425 },
  { federation: 'HKWPA (IPF)', gender: 'female', weightClass: '63', squatKg: 167.5, benchKg: 102.5, deadliftKg: 197.5, totalKg: 455 },
  { federation: 'HKWPA (IPF)', gender: 'female', weightClass: '69', squatKg: 175, benchKg: 107.5, deadliftKg: 205, totalKg: 475 },
];

export interface FormCheckPost {
  id: string;
  author: string;
  weightClass: string;
  lift: 'squat' | 'bench' | 'deadlift';
  weightKg: number;
  reps: number;
  rpe: number;
  tags: string[];
  captionZh: string;
  captionEn: string;
  whiteLights: number;
  redLights: number;
  createdAt: string;
}

export const INITIAL_FORM_CHECKS: FormCheckPost[] = [
  {
    id: 'fc-1',
    author: 'Kenji_74kg',
    weightClass: 'M 74kg',
    lift: 'squat',
    weightKg: 205,
    reps: 1,
    rpe: 8.5,
    tags: ['#深蹲深度', '#低槓', '#開把測試'],
    captionZh: '下個月 HKWPA 預計開把 205kg，想請問各位師兄呢個深度算唔算穩過白燈？',
    captionEn: 'Testing 205kg planned opener for next month’s HKWPA meet. Is this depth clearly below parallel?',
    whiteLights: 19,
    redLights: 2,
    createdAt: '2 小時前',
  },
  {
    id: 'fc-2',
    author: 'ChloeLifts_57',
    weightClass: 'F 57kg',
    lift: 'bench',
    weightKg: 72.5,
    reps: 1,
    rpe: 9,
    tags: ['#臥推停頓', '#手肘深度', '#IPF新規'],
    captionZh: '自拍練比賽停頓，感覺落槓速度有啲快，想問手肘深度同停頓時間夠唔夠？',
    captionEn: 'Practicing comp pause bench — worried my descent is slightly rushed. Does elbow depth pass IPF rules?',
    whiteLights: 14,
    redLights: 5,
    createdAt: '5 小時前',
  },
  {
    id: 'fc-3',
    author: 'Jason_Sumo83',
    weightClass: 'M 83kg',
    lift: 'deadlift',
    weightKg: 245,
    reps: 1,
    rpe: 8.5,
    tags: ['#硬舉鎖定', '#相撲硬舉', '#唔好彈槓'],
    captionZh: '相撲 245kg Top Single，最後鎖定嗰下膝頭有冇少少未完全鎖死？',
    captionEn: '245kg sumo top single — checking if knees are fully locked before down command.',
    whiteLights: 11,
    redLights: 4,
    createdAt: '1 日前',
  },
];

export interface PartnerPost {
  id: string;
  name: string;
  districtZh: string;
  districtEn: string;
  gymName: string;
  scheduleZh: string;
  scheduleEn: string;
  levelZh: string;
  levelEn: string;
  noteZh: string;
  noteEn: string;
}

export const INITIAL_PARTNERS: PartnerPost[] = [
  {
    id: 'p-1',
    name: 'Marcus (M 83kg)',
    districtZh: '觀塘',
    districtEn: 'Kwun Tong',
    gymName: 'KT Iron Lab',
    scheduleZh: '星期一、三、五 19:30 - 21:30',
    scheduleEn: 'Mon / Wed / Fri 19:30 - 21:30',
    levelZh: 'SBD 總和 ~560kg',
    levelEn: 'SBD Total ~560kg',
    noteZh: '搵拍檔互相 Spot 臥推、幫手影側面深蹲深度，備戰春季賽！',
    noteEn: 'Looking for a spotter for heavy bench & side-angle squat depth checks for spring meet.',
  },
  {
    id: 'p-2',
    name: 'Mandy (F 57kg)',
    districtZh: '旺角',
    districtEn: 'Mong Kok',
    gymName: 'MK Barbell Club',
    scheduleZh: '星期六、日 14:00 - 16:30',
    scheduleEn: 'Sat & Sun 14:00 - 16:30',
    levelZh: '新手備戰首場比賽',
    levelEn: 'Novice prepping for first meet',
    noteZh: '想搵女仔健力拍檔一齊練 SBD 同熟習比賽口令。',
    noteEn: 'Looking for a female lifting partner to practice SBD & competition commands together.',
  },
  {
    id: 'p-3',
    name: 'Terence (M 93kg)',
    districtZh: '葵涌',
    districtEn: 'Kwai Chung',
    gymName: 'KC Strength Warehouse',
    scheduleZh: '星期二、四 20:00 後',
    scheduleEn: 'Tue / Thu after 20:00',
    levelZh: 'SBD 總和 ~640kg',
    levelEn: 'SBD Total ~640kg',
    noteZh: '一齊換片快好多，歡迎任何量級舉手一齊操！',
    noteEn: 'Faster plate loading together — all weight classes welcome!',
  },
];

export interface HkCoach {
  id: string;
  nameZh: string;
  nameEn: string;
  roleZh: string;
  roleEn: string;
  credentials: string[];
  areasZh: string;
  areasEn: string;
  specialtyZh: string;
  specialtyEn: string;
}

export const HK_COACHES: HkCoach[] = [
  {
    id: 'c-1',
    nameZh: '陳志豪教練 (Coach Ho)',
    nameEn: 'Coach Ho Chan',
    roleZh: '健力主教練 / 比賽臨場指導',
    roleEn: 'Head Powerlifting Coach & Meet Handler',
    credentials: ['IPF Level 2 Coach', '前港隊代表', 'CSCS'],
    areasZh: '觀塘 / 旺角 / 線上課表',
    areasEn: 'Kwun Tong / Mong Kok / Online',
    specialtyZh: '賽前 12 週 Peaking、降體重策略、比賽當日試舉決策',
    specialtyEn: '12-week meet peaking, water-cut guidance, and meet-day attempt selection',
  },
  {
    id: 'c-2',
    nameZh: '林詠欣物理治療師 (Wing Lam, PT)',
    nameEn: 'Wing Lam, Registered Physiotherapist',
    roleZh: '註冊物理治療師（專攻力量運動）',
    roleEn: 'Barbell Sports Physiotherapist',
    credentials: ['香港註冊物理治療師', '健力選手 (F 63kg)'],
    areasZh: '銅鑼灣 / 荔枝角',
    areasEn: 'Causeway Bay / Lai Chi Kok',
    specialtyZh: '下背痛復康、深蹲髖關節夾擠、臥推肩部穩定重建',
    specialtyEn: 'Lower-back rehab, squat hip impingement, and bench shoulder stability',
  },
  {
    id: 'c-3',
    nameZh: 'Alex Wong',
    nameEn: 'Alex Wong',
    roleZh: '新手健力技術教練',
    roleEn: 'Beginner SBD Technique Coach',
    credentials: ['國家二級裁判', 'AASFP', '83kg 級選手'],
    areasZh: '葵涌 / 沙田 / 線上 Form Check',
    areasEn: 'Kwai Chung / Sha Tin / Online',
    specialtyZh: '零基礎三項動作建立、呼吸核心支撐 (Bracing)、首場比賽陪賽',
    specialtyEn: 'Foundational SBD mechanics, bracing, and first-time meet handling',
  },
];
