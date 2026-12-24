import type { UserData } from '../types/quiz';

/**
 * 云端多端同步预留接口（SyncAdapter）
 * 默认使用 LocalOnlySyncAdapter，确保无网络环境完全离线运行。
 * 后续接入 Supabase 或 Firebase 时，只需实现此接口并替换 defaultSyncAdapter 即可。
 */
export interface SyncStatus {
  provider: 'local' | 'supabase' | 'firebase';
  connected: boolean;
  lastSyncedAt: number | null;
  accountLabel?: string;
}

export interface CloudSyncAdapter {
  readonly provider: SyncStatus['provider'];
  getStatus(): SyncStatus;
  push(data: UserData): Promise<{ ok: boolean; syncedAt: number; message?: string }>;
  pull(): Promise<{ ok: boolean; data?: UserData; message?: string }>;
}

/** 默认纯本地离线适配器 */
export class LocalOnlySyncAdapter implements CloudSyncAdapter {
  readonly provider = 'local' as const;

  getStatus(): SyncStatus {
    return {
      provider: 'local',
      connected: false,
      lastSyncedAt: null,
      accountLabel: '本地离线模式（已自动保存至本机）',
    };
  }

  async push(_data: UserData) {
    return {
      ok: true,
      syncedAt: Date.now(),
      message: '当前为纯本地离线存储模式，数据已实时保存在本机浏览器中。',
    };
  }

  async pull() {
    return {
      ok: false,
      message: '尚未绑定云端同步后端（已预留 Supabase / Firebase 接入位）。',
    };
  }
}

/**
 * 预留：Supabase 同步适配器模板（填写 URL 与 Anon Key 后即可启用）
 */
export class SupabaseSyncAdapter implements CloudSyncAdapter {
  readonly provider = 'supabase' as const;
  private endpoint: string;
  private apiKey: string;
  private userId: string;
  private lastSyncedAt: number | null = null;

  constructor(config: { endpoint: string; apiKey: string; userId: string }) {
    this.endpoint = config.endpoint;
    this.apiKey = config.apiKey;
    this.userId = config.userId;
  }

  getStatus(): SyncStatus {
    return {
      provider: 'supabase',
      connected: Boolean(this.endpoint && this.apiKey && this.userId),
      lastSyncedAt: this.lastSyncedAt,
      accountLabel: this.userId ? `Supabase · ${this.userId}` : '未配置',
    };
  }

  async push(data: UserData) {
    const res = await fetch(`${this.endpoint}/rest/v1/user_quiz_state`, {
      method: 'POST',
      headers: {
        apikey: this.apiKey,
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({ user_id: this.userId, payload: data, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) {
      return { ok: false, syncedAt: Date.now(), message: `同步失败 (${res.status})` };
    }
    this.lastSyncedAt = Date.now();
    return { ok: true, syncedAt: this.lastSyncedAt };
  }

  async pull() {
    const res = await fetch(
      `${this.endpoint}/rest/v1/user_quiz_state?user_id=eq.${encodeURIComponent(this.userId)}&select=payload`,
      {
        headers: {
          apikey: this.apiKey,
          Authorization: `Bearer ${this.apiKey}`,
        },
      }
    );
    if (!res.ok) return { ok: false, message: `拉取失败 (${res.status})` };
    const rows = (await res.json()) as Array<{ payload: UserData }>;
    return rows.length ? { ok: true, data: rows[0].payload } : { ok: false, message: '云端暂无存档' };
  }
}

export const defaultSyncAdapter: CloudSyncAdapter = new LocalOnlySyncAdapter();
