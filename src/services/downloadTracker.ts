import {
  addDoc,
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { getFirebaseDb } from './firebase';

export type DownloadPlatform =
  | 'android_apk'
  | 'windows_exe'
  | 'ios_profile'
  | 'pwa_install'
  | 'releases_page';

export interface DownloadEventInput {
  platform: DownloadPlatform;
  os: string;
  browser: string;
  sourceUrl?: string;
  isStandalone?: boolean;
}

export interface DownloadEventRecord {
  id: string;
  platform: DownloadPlatform;
  os: string;
  browser: string;
  sourceUrl?: string;
  appVersion?: string;
  isStandalone?: boolean;
  createdAt: Date | null;
}

export interface DownloadStatsSnapshot {
  totalCount: number;
  todayCount: number;
  byPlatform: Record<DownloadPlatform, number>;
  byBrowser: Array<{ browser: string; count: number }>;
  dailyTrend: Array<{ dateKey: string; label: string; count: number }>;
  recentEvents: DownloadEventRecord[];
  sampledFrom: number;
  truncated: boolean;
}

export const PLATFORM_LABELS: Record<DownloadPlatform, string> = {
  android_apk: 'Android (.apk)',
  windows_exe: 'Windows (.exe)',
  ios_profile: 'iOS 描述文件',
  pwa_install: 'PWA 添加桌面',
  releases_page: 'Releases 发布页',
};

const ALL_PLATFORMS: DownloadPlatform[] = [
  'android_apk',
  'windows_exe',
  'ios_profile',
  'pwa_install',
  'releases_page',
];

const APP_VERSION = '1.0.0';
const EVENTS_COLLECTION = 'download_events';
const MAX_FETCH_EVENTS = 1000;

function sanitizeStr(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

/**
 * 上报一次下载点击事件到 Firestore（未配置 Firebase 或网络失败时静默忽略，不影响用户下载）
 */
export async function trackDownloadEvent(input: DownloadEventInput): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  try {
    const payload = {
      platform: input.platform,
      os: sanitizeStr(input.os, 32) || 'other',
      browser: sanitizeStr(input.browser, 40) || 'other',
      sourceUrl: sanitizeStr(
        input.sourceUrl ?? (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : ''),
        500,
      ),
      appVersion: APP_VERSION,
      isStandalone: Boolean(input.isStandalone),
      userAgent: sanitizeStr(typeof navigator !== 'undefined' ? navigator.userAgent : '', 300),
      createdAt: serverTimestamp(),
    };

    await addDoc(collection(db, EVENTS_COLLECTION), payload);
  } catch {
    // 静默失败：绝不阻塞或打断用户下载
  }
}

/**
 * 检查当前登录用户是否在 Firestore admins/{uid} 集合中
 */
export async function checkIsAdmin(uid: string): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db || !uid) return false;
  const snap = await getDoc(doc(db, 'admins', uid));
  return snap.exists();
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 管理员拉取下载统计概览与最近记录
 */
export async function fetchDownloadStats(): Promise<DownloadStatsSnapshot> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase 尚未配置');
  }

  const colRef = collection(db, EVENTS_COLLECTION);

  // 1. 精确总次数与各平台次数（服务端聚合计数，费用低且不受 1000 条采样上限影响）
  const [totalSnap, ...platformSnaps] = await Promise.all([
    getCountFromServer(colRef),
    ...ALL_PLATFORMS.map((platform) =>
      getCountFromServer(query(colRef, where('platform', '==', platform))),
    ),
  ]);

  const totalCount = totalSnap.data().count;
  const byPlatform = ALL_PLATFORMS.reduce(
    (acc, platform, idx) => {
      acc[platform] = platformSnaps[idx].data().count;
      return acc;
    },
    {} as Record<DownloadPlatform, number>,
  );

  // 2. 最近事件（用于趋势图、浏览器分布、今日计数与明细表）
  const recentQuery = query(colRef, orderBy('createdAt', 'desc'), limit(MAX_FETCH_EVENTS));
  const recentSnap = await getDocs(recentQuery);

  const now = new Date();
  const todayKey = toLocalDateKey(now);

  // 构造近 14 天日期桶
  const trendMap = new Map<string, number>();
  const orderedKeys: Array<{ key: string; label: string }> = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = toLocalDateKey(d);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    trendMap.set(key, 0);
    orderedKeys.push({ key, label });
  }

  const browserMap = new Map<string, number>();
  let todayCount = 0;

  const recentEvents: DownloadEventRecord[] = recentSnap.docs.map((docSnap) => {
    const data = docSnap.data();
    const rawTs = data.createdAt as Timestamp | undefined;
    const createdAt = rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null;

    if (createdAt) {
      const dayKey = toLocalDateKey(createdAt);
      if (dayKey === todayKey) todayCount += 1;
      if (trendMap.has(dayKey)) {
        trendMap.set(dayKey, (trendMap.get(dayKey) ?? 0) + 1);
      }
    }

    const browserName = typeof data.browser === 'string' && data.browser.trim() ? data.browser.trim() : '未知浏览器';
    browserMap.set(browserName, (browserMap.get(browserName) ?? 0) + 1);

    return {
      id: docSnap.id,
      platform: (ALL_PLATFORMS.includes(data.platform) ? data.platform : 'releases_page') as DownloadPlatform,
      os: typeof data.os === 'string' ? data.os : 'other',
      browser: browserName,
      sourceUrl: typeof data.sourceUrl === 'string' ? data.sourceUrl : undefined,
      appVersion: typeof data.appVersion === 'string' ? data.appVersion : undefined,
      isStandalone: Boolean(data.isStandalone),
      createdAt,
    };
  });

  const byBrowser = Array.from(browserMap.entries())
    .map(([browser, count]) => ({ browser, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const dailyTrend = orderedKeys.map(({ key, label }) => ({
    dateKey: key,
    label,
    count: trendMap.get(key) ?? 0,
  }));

  return {
    totalCount,
    todayCount,
    byPlatform,
    byBrowser,
    dailyTrend,
    recentEvents: recentEvents.slice(0, 50),
    sampledFrom: recentSnap.size,
    truncated: totalCount > MAX_FETCH_EVENTS,
  };
}
