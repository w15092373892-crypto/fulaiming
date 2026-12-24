import type { Question, QuestionType } from '../types/quiz';
import { getChapterMeta, normalizeChapterKey, QUESTION_TYPE_LABELS } from '../data/chapters';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function parseLetterIndices(ans: string): number[] {
  return ans
    .toUpperCase()
    .replace(/[^A-H]/g, '')
    .split('')
    .map((ch) => LETTERS.indexOf(ch))
    .filter((i) => i >= 0);
}

function normalizeImportedType(raw?: string): QuestionType {
  const s = (raw || '').trim().toLowerCase();
  if (['single', '单选', '单选题'].includes(s)) return 'single';
  if (['multiple', '多选', '多选题'].includes(s)) return 'multiple';
  if (['boolean', 'judge', '判断', '判断题'].includes(s)) return 'boolean';
  if (['blank', '填空', '填空题'].includes(s)) return 'blank';
  if (['term', '名解', '名词解释'].includes(s)) return 'term';
  if (['short', '简答', '简答题'].includes(s)) return 'short';
  if (['chapter_quiz', '随堂自查'].includes(s)) return 'chapter_quiz';
  return 'single';
}

function formatReadableAnswer(type: QuestionType, raw: Question['answerRaw'], options?: string[] | null): string {
  if (type === 'single' && typeof raw === 'number') {
    return `${LETTERS[raw] || raw}${options?.[raw] ? `（${options[raw]}）` : ''}`;
  }
  if (type === 'multiple' && Array.isArray(raw)) {
    const nums = raw as number[];
    return nums.map((i) => LETTERS[i]).join('');
  }
  if (type === 'boolean') {
    const isTrue = raw === 0 || raw === true || String(raw) === '正确';
    return isTrue ? 'A（正确）' : 'B（错误）';
  }
  if (type === 'blank' && Array.isArray(raw)) {
    return (raw as string[][]).map((g, idx) => `第${idx + 1}空：${g.join(' / ')}`).join('；');
  }
  return String(raw ?? '');
}

/** 解析 RFC 4180 CSV（支持引号与多行单元格） */
function parseCsvRows(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.length > 0));
}

export function parseQuestionsFromJSON(text: string): { questions: Question[]; errors: string[] } {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return { questions: [], errors: [`JSON 语法解析失败：${(e as Error).message}`] };
  }

  let list: unknown[] = [];
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.all_questions)) list = obj.all_questions;
    else if (Array.isArray(obj.questions)) list = obj.questions;
  }

  if (!list.length) {
    return { questions: [], errors: ['未在 JSON 中找到有效的题目数组（支持根数组、questions 或 all_questions 字段）。'] };
  }

  const questions: Question[] = [];
  const now = Date.now();

  list.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      errors.push(`第 ${idx + 1} 条数据格式无效，已跳过`);
      return;
    }
    const item = entry as Record<string, unknown>;
    const qText = String(item.question || item.q || '').trim();
    if (!qText) {
      errors.push(`第 ${idx + 1} 题缺少题干（question），已跳过`);
      return;
    }

    const type = normalizeImportedType(String(item.type || item.typeName || 'single'));
    const rawOpts = Array.isArray(item.options)
      ? (item.options as unknown[]).map((o) => String(o).replace(/^[A-H]\.\s*/, '').trim()).filter(Boolean)
      : type === 'boolean'
        ? ['正确', '错误']
        : null;

    let answerRaw: Question['answerRaw'] = item.answerRaw as Question['answerRaw'];
    if (answerRaw === undefined) {
      const ansField = item.answer ?? item.a ?? item.answerShort;
      if (type === 'single') {
        if (typeof ansField === 'number') answerRaw = ansField;
        else answerRaw = parseLetterIndices(String(ansField || 'A'))[0] ?? 0;
      } else if (type === 'multiple') {
        if (Array.isArray(ansField)) answerRaw = ansField.map(Number);
        else answerRaw = parseLetterIndices(String(ansField || 'AB'));
      } else if (type === 'boolean') {
        const s = String(ansField || '').trim().toLowerCase();
        answerRaw = ['true', '1', 'a', '对', '正确', '√'].includes(s) ? 0 : 1;
      } else if (type === 'blank') {
        if (Array.isArray(ansField)) {
          answerRaw = ansField.map((g) => (Array.isArray(g) ? g.map(String) : [String(g)]));
        } else {
          answerRaw = String(ansField || '')
            .split(/[；;|]/)
            .map((part) => part.split('/').map((x) => x.trim()).filter(Boolean))
            .filter((g) => g.length > 0);
        }
      } else {
        answerRaw = String(ansField || '').trim();
      }
    }

    const chKey = normalizeChapterKey(String(item.chapterKey || item.chapter || item.ch || 'intro'));
    const chMeta = getChapterMeta(chKey);

    questions.push({
      id: String(item.id || `custom_${now}_${idx + 1}`),
      source: 'CUSTOM_IMPORT',
      type,
      typeName: QUESTION_TYPE_LABELS[type],
      chapterKey: chMeta.key,
      chapterName: String(item.chapterName || chMeta.fullName),
      question: qText,
      options: rawOpts,
      answerRaw,
      answerText: String(item.answerText || formatReadableAnswer(type, answerRaw, rawOpts)),
      explanation: item.explanation || item.exp ? String(item.explanation || item.exp) : null,
      image: item.image ? String(item.image) : null,
      imageCaption: item.imageCaption ? String(item.imageCaption) : null,
      confusionNote: item.confusionNote ? String(item.confusionNote) : null,
      custom: true,
    });
  });

  return { questions, errors };
}

export function parseQuestionsFromCSV(text: string): { questions: Question[]; errors: string[] } {
  const rows = parseCsvRows(text);
  if (rows.length < 2) {
    return { questions: [], errors: ['CSV 文件至少需要包含表头行和一条题目数据。'] };
  }

  const header = rows[0].map((h) => h.toLowerCase());
  const col = (...names: string[]) => header.findIndex((h) => names.some((n) => h.includes(n)));

  const idxType = col('题型', 'type');
  const idxCh = col('章节', 'chapter');
  const idxQ = col('题目', '题干', 'question');
  const idxA = col('选项a', 'optiona');
  const idxB = col('选项b', 'optionb');
  const idxC = col('选项c', 'optionc');
  const idxD = col('选项d', 'optiond');
  const idxE = col('选项e', 'optione');
  const idxAns = col('答案简称', '答案', 'answer');
  const idxExp = col('解析', 'explanation');
  const idxImg = col('图片', 'image');

  if (idxQ < 0 || idxAns < 0) {
    return { questions: [], errors: ['CSV 表头需至少包含“题目”和“答案”列，建议先下载标准模板对照填写。'] };
  }

  const errors: string[] = [];
  const questions: Question[] = [];
  const now = Date.now();

  rows.slice(1).forEach((r, rowIdx) => {
    const qText = (r[idxQ] || '').trim();
    if (!qText) return;

    const type = normalizeImportedType(idxType >= 0 ? r[idxType] : 'single');
    const rawOptions = [idxA, idxB, idxC, idxD, idxE]
      .filter((i) => i >= 0)
      .map((i) => (r[i] || '').replace(/^[A-H]\.\s*/, '').trim())
      .filter(Boolean);

    const options = type === 'boolean' ? ['正确', '错误'] : rawOptions.length > 0 ? rawOptions : null;
    const ansStr = (r[idxAns] || '').trim();

    let answerRaw: Question['answerRaw'] = ansStr;
    if (type === 'single') {
      answerRaw = parseLetterIndices(ansStr)[0] ?? 0;
    } else if (type === 'multiple') {
      answerRaw = parseLetterIndices(ansStr);
    } else if (type === 'boolean') {
      answerRaw = ['对', '正确', 'true', 'a', '1', '√'].includes(ansStr.toLowerCase()) ? 0 : 1;
    } else if (type === 'blank') {
      answerRaw = ansStr
        .split(/[；;|]/)
        .map((part) => part.split('/').map((x) => x.trim()).filter(Boolean))
        .filter((g) => g.length > 0);
    }

    const rawCh = idxCh >= 0 ? r[idxCh] : 'intro';
    const inferredCh =
      rawCh.includes('绪论') ? 'intro'
        : rawCh.includes('一') || rawCh.includes('损伤') ? 'injury'
          : rawCh.includes('二') || rawCh.includes('修复') ? 'repair'
            : rawCh.includes('三') || rawCh.includes('循环') ? 'circulation'
              : rawCh.includes('四') || rawCh.includes('炎症') ? 'inflammation'
                : rawCh.includes('五') || rawCh.includes('肿瘤') ? 'tumor'
                  : normalizeChapterKey(rawCh);
    const chMeta = getChapterMeta(inferredCh);

    questions.push({
      id: `csv_${now}_${rowIdx + 1}`,
      source: 'CUSTOM_CSV',
      type,
      typeName: QUESTION_TYPE_LABELS[type],
      chapterKey: chMeta.key,
      chapterName: rawCh || chMeta.fullName,
      question: qText,
      options,
      answerRaw,
      answerText: formatReadableAnswer(type, answerRaw, options),
      explanation: idxExp >= 0 && r[idxExp] ? r[idxExp] : null,
      image: idxImg >= 0 && r[idxImg] ? r[idxImg] : null,
      custom: true,
    });
  });

  if (!questions.length) errors.push('未能解析出有效题目行。');
  return { questions, errors };
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadJsonTemplate() {
  const sample = [
    {
      type: 'single',
      chapterKey: 'inflammation',
      question: '【示例单选】金黄色葡萄球菌感染最常引起的化脓性炎类型是？',
      options: ['蜂窝织炎', '脓肿', '假膜性炎', '浆液性炎'],
      answer: 'B',
      explanation: '金黄色葡萄球菌产生血浆凝固酶，使纤维蛋白原转变为纤维蛋白，限制病变扩散而形成局限性脓肿。',
      image: '',
    },
    {
      type: 'boolean',
      chapterKey: 'tumor',
      question: '【示例判断】原位癌已经突破基底膜发生早期浸润。',
      answer: '错误',
      explanation: '原位癌局限于上皮层内，尚未突破基底膜。',
    },
    {
      type: 'multiple',
      chapterKey: 'circulation',
      question: '【示例多选】下列属于血栓形成三大基本条件的有？',
      options: ['心血管内皮细胞损伤', '血流状态异常', '血液凝固性增高', '血压下降'],
      answer: 'ABC',
      explanation: 'Virchow 三要素：内皮损伤、血流缓慢或涡流、血液高凝状态。',
    },
  ];
  downloadTextFile('病理刷刷乐_导入模板.json', JSON.stringify(sample, null, 2), 'application/json;charset=utf-8');
}

export function downloadCsvTemplate() {
  const rows = [
    ['题型', '所属章节', '题目', '选项A', '选项B', '选项C', '选项D', '选项E', '答案', '解析', '图片链接'],
    ['单选题', '第四章 炎症', '金黄色葡萄球菌感染最常引起的化脓性炎类型是？', '蜂窝织炎', '脓肿', '假膜性炎', '浆液性炎', '', 'B', '金葡菌产生血浆凝固酶，局限化形成脓肿。', ''],
    ['判断题', '第五章 肿瘤', '原位癌已经突破基底膜发生早期浸润。', '', '', '', '', '', '错误', '原位癌尚未突破基底膜。', ''],
    ['多选题', '第三章 局部血液循环障碍', '血栓形成的基本条件包括？', '内皮损伤', '血流缓慢或涡流', '血液高凝状态', '血管扩张', '', 'ABC', 'Virchow三要素：内皮损伤、血流异常、高凝状态。', ''],
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n');
  downloadTextFile('病理刷刷乐_导入模板.csv', csv, 'text/csv;charset=utf-8');
}
