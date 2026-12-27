import React, { useRef, useState } from 'react';
import {
  Upload,
  FileJson,
  FileSpreadsheet,
  Download,
  Cloud,
  HardDrive,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Database,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import {
  downloadCsvTemplate,
  downloadJsonTemplate,
  downloadTextFile,
  parseQuestionsFromCSV,
  parseQuestionsFromJSON,
} from '../services/importer';
import type { UserData } from '../types/quiz';

export const BankManagerPage: React.FC = () => {
  const {
    allQuestions,
    userData,
    syncStatus,
    importQuestions,
    clearCustomQuestions,
    restoreFullBackup,
    resetAllProgress,
    showToast,
  } = useAppState();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [importLog, setImportLog] = useState<{ ok: boolean; text: string; warnings?: string[] } | null>(
    null
  );

  const builtinCount = allQuestions.length - userData.customQuestions.length;

  const handleUploadBank = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    const result = isCsv ? parseQuestionsFromCSV(text) : parseQuestionsFromJSON(text);

    if (result.questions.length > 0) {
      const added = importQuestions(result.questions);
      setImportLog({
        ok: true,
        text: `成功从「${file.name}」导入 ${added} 道题目，已自动合并至对应章节！`,
        warnings: result.errors,
      });
    } else {
      setImportLog({
        ok: false,
        text: result.errors[0] || '未能解析出有效题目，请下载标准模板对照格式。',
        warnings: result.errors.slice(1),
      });
    }
  };

  const handleExportBackup = () => {
    downloadTextFile(
      `奶蛙刷刷乐_学习备份_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(userData, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('已导出完整学习进度、错题与笔记备份', 'brand');
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as UserData;
      if (!parsed || typeof parsed !== 'object' || !parsed.answeredMap) {
        showToast('备份文件格式无效', 'danger');
        return;
      }
      restoreFullBackup(parsed);
    } catch {
      showToast('备份 JSON 解析失败', 'danger');
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-tight">题库管理与离线存储</h1>
        <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
          内置病理学 168 题 + 生理学 155 题，共 {builtinCount} 道真题，支持上传 JSON / CSV 无限扩充
        </p>
      </div>

      {/* 题库概览 */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="paper-card p-5">
          <div className="flex items-center justify-between text-[12.5px] text-[var(--text-muted)]">
            <span>内置标准题库</span>
            <Database className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="text-[26px] font-semibold mt-2">
            {builtinCount} <span className="text-[13px] font-normal text-[var(--text-muted)]">题</span>
          </div>
          <div className="text-[12px] text-[var(--text-secondary)] mt-1">病理学第 1–5 章 & 生理学 9 份复习</div>
        </div>

        <div className="paper-card p-5">
          <div className="flex items-center justify-between text-[12.5px] text-[var(--text-muted)]">
            <span>用户扩充题库</span>
            <Upload className="w-4 h-4 text-[var(--amber)]" />
          </div>
          <div className="text-[26px] font-semibold mt-2">
            {userData.customQuestions.length}{' '}
            <span className="text-[13px] font-normal text-[var(--text-muted)]">题</span>
          </div>
          <div className="text-[12px] text-[var(--text-secondary)] mt-1">支持携带病理切片图片 URL</div>
        </div>

        <div className="paper-card p-5">
          <div className="flex items-center justify-between text-[12.5px] text-[var(--text-muted)]">
            <span>个人笔记总数</span>
            <HardDrive className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="text-[26px] font-semibold mt-2">
            {Object.keys(userData.notes).length}{' '}
            <span className="text-[13px] font-normal text-[var(--text-muted)]">条</span>
          </div>
          <div className="text-[12px] text-[var(--text-secondary)] mt-1">离线本地自动持久保存</div>
        </div>
      </section>

      {/* 一键导入题库 */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-[16.5px] font-semibold">一键导入自定义题库</h2>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            支持导入标准 JSON 或 Excel 导出的 CSV（UTF-8）文件，自动识别单选、多选、判断、填空、名解与简答题型，也兼容刚刚导出的全库 JSON/CSV。
          </p>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg)] p-6 sm:p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center mx-auto">
            <Upload className="w-5 h-5" />
          </div>
          <div className="text-[14.5px] font-medium text-[var(--text-primary)]">
            选择本地 JSON 或 CSV 题库文件
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              onChange={handleUploadBank}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="option-press px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
            >
              上传题库文件
            </button>
            <button
              onClick={downloadJsonTemplate}
              className="option-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--bg-subtle)] text-[13px] text-[var(--text-primary)] cursor-pointer"
            >
              <FileJson className="w-4 h-4 text-[var(--brand)]" />
              <span>下载 JSON 模板</span>
            </button>
            <button
              onClick={downloadCsvTemplate}
              className="option-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--bg-subtle)] text-[13px] text-[var(--text-primary)] cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[var(--brand)]" />
              <span>下载 CSV/Excel 模板</span>
            </button>
          </div>
        </div>

        {importLog && (
          <div
            className={`p-4 rounded-2xl border text-[13.5px] flex items-start gap-2.5 ${
              importLog.ok
                ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand)]'
                : 'bg-[var(--danger-soft)] border-[var(--danger-border)] text-[var(--danger)]'
            }`}
          >
            {importLog.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="font-medium">{importLog.text}</div>
              {importLog.warnings && importLog.warnings.length > 0 && (
                <ul className="text-[12px] opacity-85 list-disc pl-4">
                  {importLog.warnings.slice(0, 5).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {userData.customQuestions.length > 0 && (
          <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[13px]">
            <span className="text-[var(--text-secondary)]">
              当前包含 {userData.customQuestions.length} 道手动导入题目
            </span>
            <button
              onClick={() => {
                if (window.confirm('确认清空全部手动导入的题目吗？（内置 168 题不受影响）')) {
                  clearCustomQuestions();
                }
              }}
              className="inline-flex items-center gap-1 text-[var(--danger)] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>清空导入题</span>
            </button>
          </div>
        )}
      </section>

      {/* 本地离线备份 & 云端同步接口说明 */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="paper-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-[15px] font-semibold">
            <HardDrive className="w-4 h-4 text-[var(--brand)]" />
            <span>学习数据备份与迁移</span>
          </div>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            所有刷题记录、错题斩题状态、收藏标签、个人笔记与自定义题目均支持离线保存；可导出 JSON 文件在手机、平板与电脑间无损迁移。
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportBackup}
              className="option-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] text-[13px] font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出学习备份</span>
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreBackup}
              className="hidden"
            />
            <button
              onClick={() => backupInputRef.current?.click()}
              className="option-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-primary)] text-[13px] font-medium cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>导入备份恢复</span>
            </button>
            <button
              onClick={() => {
                if (window.confirm('确定清空全部做题统计、错题本和打卡记录吗？此操作不可撤销。')) {
                  resetAllProgress();
                }
              }}
              className="option-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-[13px] font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置进度</span>
            </button>
          </div>
        </div>

        <div className="paper-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Cloud className="w-4 h-4 text-[var(--brand)]" />
              <span>多端云同步架构（已预留）</span>
            </div>
            <span className="text-[11.5px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
              PWA 离线就绪
            </span>
          </div>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            当前状态：<strong className="text-[var(--text-primary)]">{syncStatus.accountLabel}</strong>。
          </p>
          <p className="text-[12.5px] text-[var(--text-muted)] leading-relaxed">
            代码已在 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">src/services/syncAdapter.ts</code> 中预留标准的{' '}
            <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">CloudSyncAdapter</code> 与{' '}
            <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">SupabaseSyncAdapter</code> 接口，后续配置好 Supabase / Firebase 凭据即可开启账号实时多端云同步。
          </p>
        </div>
      </section>
    </div>
  );
};
