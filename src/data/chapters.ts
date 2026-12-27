import type { QuestionType, SubjectMeta } from '../types/quiz';

export const SUBJECTS_META: SubjectMeta[] = [
  {
    id: 'pathology',
    name: '病理学',
    shortName: '病理学',
    description: '人卫版第 1–5 章 · 168 道精选互动题库',
    badge: '已内置',
  },
  {
    id: 'physiology',
    name: '生理学',
    shortName: '生理学',
    description: '学习通 9 份期末复习作业 · 155 题含逐项解析',
    badge: '新加入',
  },
];

export interface ChapterMeta {
  key: string;
  subject?: string;
  shortNo: string;
  name: string;
  fullName: string;
  description: string;
  accentHue: string;
}

export const CHAPTERS_META: ChapterMeta[] = [
  {
    key: 'intro',
    shortNo: '绪论',
    name: '绪论',
    fullName: '绪论 · 病理学概论与研究方法',
    description: '病理学研究对象、活检与细胞学检查、健康与疾病概念',
    accentHue: '#3D6B59',
  },
  {
    key: 'injury',
    shortNo: '第一章',
    name: '细胞、组织的适应和损伤',
    fullName: '第一章 · 细胞、组织的适应和损伤',
    description: '萎缩、肥大、增生、化生、变性（水肿/脂变/玻变）与坏死、凋亡',
    accentHue: '#4F7768',
  },
  {
    key: 'repair',
    shortNo: '第二章',
    name: '损伤的修复',
    fullName: '第二章 · 损伤的修复',
    description: '再生能力分类、肉芽组织与机化、一期/二期创伤愈合与骨折愈合',
    accentHue: '#5C7F70',
  },
  {
    key: 'circulation',
    shortNo: '第三章',
    name: '局部血液循环障碍',
    fullName: '第三章 · 局部血液循环障碍',
    description: '充血与槟榔肝淤血、出血、血栓形成条件与结局、栓塞与梗死',
    accentHue: '#6E7F69',
  },
  {
    key: 'inflammation',
    shortNo: '第四章',
    name: '炎症',
    fullName: '第四章 · 炎症',
    description: '变质/渗出/增生、白细胞渗出顺序、渗出液与漏出液、脓肿与蜂窝织炎、肉芽肿',
    accentHue: '#8D7356',
  },
  {
    key: 'tumor',
    subject: 'pathology',
    shortNo: '第五章',
    name: '肿瘤',
    fullName: '第五章 · 肿瘤',
    description: '异型性、良恶性鉴别、癌与肉瘤、癌前病变与原位癌、三大转移途径',
    accentHue: '#7A6373',
  },
  // ======== 生理学 9 份期末复习章 ========
  {
    key: 'physio_ch1',
    subject: 'physiology',
    shortNo: '复习1',
    name: '绪论 · 内环境与调节',
    fullName: '生理复习1 · 绪论与内环境稳态',
    description: '内环境稳态、负/正反馈调节、反射与阈强度、膜电位基础概念',
    accentHue: '#3D6B59',
  },
  {
    key: 'physio_ch2',
    subject: 'physiology',
    shortNo: '复习2',
    name: '细胞的基本功能',
    fullName: '生理复习2 · 细胞的基本功能',
    description: '跨膜转运、钠泵机制、静息电位与动作电位、兴奋-收缩耦联',
    accentHue: '#4F7768',
  },
  {
    key: 'physio_ch3',
    subject: 'physiology',
    shortNo: '复习3',
    name: '血液',
    fullName: '生理复习3 · 血液',
    description: '血细胞比容、血浆渗透压、红细胞与凝血、ABO 血型系统',
    accentHue: '#A85C54',
  },
  {
    key: 'physio_ch4',
    subject: 'physiology',
    shortNo: '复习4',
    name: '血液循环',
    fullName: '生理复习4 · 血液循环',
    description: '心动周期、心输出量、心肌电生理、动脉血压与减压反射',
    accentHue: '#9A6B5C',
  },
  {
    key: 'physio_ch5',
    subject: 'physiology',
    shortNo: '复习5',
    name: '呼吸',
    fullName: '生理复习5 · 呼吸',
    description: '肺通气、胸膜腔负压、肺泡表面活性物质、肺换气与化学调节',
    accentHue: '#48718E',
  },
  {
    key: 'physio_ch6',
    subject: 'physiology',
    shortNo: '复习6',
    name: '消化与吸收',
    fullName: '生理复习6 · 消化与吸收',
    description: '胃液/胰液/胆汁成分与作用、胃肠运动及主要营养物质吸收',
    accentHue: '#8D7356',
  },
  {
    key: 'physio_ch7',
    subject: 'physiology',
    shortNo: '复习7',
    name: '能量代谢与体温',
    fullName: '生理复习7 · 能量代谢与体温',
    description: '基础代谢率、体温调定点学说、产热与散热调节方式',
    accentHue: '#B5893D',
  },
  {
    key: 'physio_ch8',
    subject: 'physiology',
    shortNo: '复习8',
    name: '尿的生成与排出',
    fullName: '生理复习8 · 尿的生成与排出',
    description: '肾小球滤过、肾小管重吸收、尿液浓缩稀释与 ADH/醛固酮调节',
    accentHue: '#5C7F70',
  },
  {
    key: 'physio_ch9',
    subject: 'physiology',
    shortNo: '复习10',
    name: '内分泌',
    fullName: '生理复习10 · 内分泌',
    description: '下丘脑-垂体轴、甲状腺激素、糖皮质激素、胰岛素与钙磷调节',
    accentHue: '#74629B',
  },
];

export const CHAPTER_KEY_ALIAS: Record<string, string> = {
  intro: 'intro',
  ch1: 'injury',
  injury: 'injury',
  ch2: 'repair',
  repair: 'repair',
  ch3: 'circulation',
  circulation: 'circulation',
  ch4: 'inflammation',
  inflammation: 'inflammation',
  ch5: 'tumor',
  tumor: 'tumor',
};

export function normalizeChapterKey(raw?: string): string {
  if (!raw) return 'intro';
  const k = raw.trim().toLowerCase();
  return CHAPTER_KEY_ALIAS[k] || raw;
}

export function formatChapterLabel(ch: { shortNo: string; name: string }): string {
  return ch.shortNo === ch.name ? ch.name : `${ch.shortNo} · ${ch.name}`;
}

export function getChapterMeta(key: string): ChapterMeta {
  const norm = normalizeChapterKey(key);
  return (
    CHAPTERS_META.find((c) => c.key === norm) || {
      key: norm,
      shortNo: '扩展',
      name: key || '扩展章节',
      fullName: key || '扩展章节',
      description: '自定义导入章节',
      accentHue: '#3D6B59',
    }
  );
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single: '单选题',
  multiple: '多选题',
  boolean: '判断题',
  blank: '填空题',
  term: '名词解释',
  short: '简答题',
  chapter_quiz: '随堂自查',
};

export const DEFAULT_TAGS = ['高频考点', '切片易混', '考前必看', '机制理解', '易错陷阱'];

/** 解析区自动高亮的病理学核心考点关键词 */
export const PATHOLOGY_HIGHLIGHT_TERMS = [
  '凝固性坏死',
  '液化性坏死',
  '干酪样坏死',
  '脂肪坏死',
  '纤维素样坏死',
  '干性坏疽',
  '湿性坏疽',
  '气性坏疽',
  '核固缩',
  '核碎裂',
  '核溶解',
  '细胞水肿',
  '气球样变',
  '脂肪变性',
  '玻璃样变性',
  '玻璃样变',
  '鳞状上皮化生',
  '肠上皮化生',
  '萎缩',
  '代偿性肥大',
  '凋亡',
  '永久性细胞',
  '稳定细胞',
  '不稳定细胞',
  '肉芽组织',
  '一期愈合',
  '二期愈合',
  '机化',
  '再通',
  '槟榔肝',
  '肺淤血',
  '肝淤血',
  '心血管内皮细胞损伤',
  '内皮损伤',
  '白色血栓',
  '混合血栓',
  '红色血栓',
  '透明血栓',
  '脂肪栓塞',
  '羊水栓塞',
  '贫血性梗死',
  '出血性梗死',
  '变质',
  '渗出',
  '增生',
  '中性粒细胞',
  '巨噬细胞',
  '淋巴细胞',
  '浆细胞',
  '渗出液',
  '漏出液',
  '假膜',
  '纤维素性炎',
  '化脓性炎',
  '浆液性炎',
  '出血性炎',
  '蜂窝织炎',
  '脓肿',
  '肉芽肿性炎',
  '炎性假瘤',
  '异型性',
  '病理性核分裂象',
  '膨胀性生长',
  '浸润性生长',
  '外生性生长',
  '原位癌',
  '癌前病变',
  '黏膜白斑',
  '淋巴道转移',
  '血道转移',
  '种植性转移',
  '恶病质',
  '活体组织检查',
  '脱落细胞学',
  '钠-钾泵',
  '脂褐素',
  '溶血性链球菌',
  '金黄色葡萄球菌',
  '前列腺素',
  // 生理学高频核心考点词
  '内环境稳态',
  '内环境',
  '细胞外液',
  '负反馈调节',
  '正反馈调节',
  '神经调节',
  '体液调节',
  '自身调节',
  '反射弧',
  '阈强度',
  '阈电位',
  '静息电位',
  '动作电位',
  '去极化',
  '反极化',
  '复极化',
  '超极化',
  '钠泵',
  '血细胞比容',
  '血浆胶体渗透压',
  '血浆晶体渗透压',
  '凝血因子',
  '心动周期',
  '心输出量',
  '每搏输出量',
  '射血分数',
  '中心静脉压',
  '减压反射',
  '胸膜腔内压',
  '肺活量',
  '时间肺活量',
  '肺泡表面活性物质',
  '肺泡Ⅱ型上皮细胞',
  '通气/血流比值',
  '肺泡通气量',
  '胃蛋白酶原',
  '内因子',
  '胆汁',
  '胰液',
  '基础代谢率',
  '体温调定点',
  '肾小球滤过率',
  '有效滤过压',
  '抗利尿激素',
  'ADH',
  '醛固酮',
  '髓袢逆流倍增',
  '甲状腺激素',
  '糖皮质激素',
  '胰岛素',
  '生长激素',
];

/** 常见易混淆病理学概念速查对照（按关键词自动匹配展示在解析区） */
export const CONFUSION_PAIRS: Array<{ keywords: string[]; title: string; compare: string }> = [
  {
    keywords: ['萎缩', '肥大', '增生', '化生'],
    title: '易混淆对比：肥大 vs 增生 vs 化生',
    compare: '肥大 = 细胞体积增大；增生 = 细胞数量增多；化生 = 一种成熟组织被另一种成熟组织取代（同源细胞间，非直接癌变）。',
  },
  {
    keywords: ['凝固性坏死', '液化性坏死', '干酪样坏死'],
    title: '易混淆对比：三种常见坏死好发部位',
    compare: '凝固性坏死多见于心、肾、脾；液化性坏死多见于脑与脓肿；干酪样坏死是结核病特征性坏死（属特殊凝固性坏死）。',
  },
  {
    keywords: ['坏死', '凋亡'],
    title: '易混淆对比：坏死 vs 凋亡',
    compare: '坏死为被动、病理性、成片死亡，细胞膜破裂并引发明显炎症；凋亡为主动基因调控的程序性单个细胞死亡，无炎症反应。',
  },
  {
    keywords: ['永久性细胞', '稳定细胞', '不稳定细胞'],
    title: '易混淆对比：三类细胞再生能力',
    compare: '不稳定细胞（表皮、黏膜、造血）持续分裂；稳定细胞（肝、肾小管、平滑肌）损伤后分裂；永久性细胞（神经、心肌、骨骼肌）不可再生。',
  },
  {
    keywords: ['贫血性梗死', '出血性梗死', '楔形'],
    title: '易混淆对比：贫血性梗死 vs 出血性梗死',
    compare: '贫血性梗死见于组织致密、侧支少的心/肾/脾（灰白、楔形或地图状）；出血性梗死见于组织疏松、双重血供的肺/肠（暗红、先有严重淤血）。',
  },
  {
    keywords: ['渗出液', '漏出液'],
    title: '易混淆对比：渗出液 vs 漏出液',
    compare: '渗出液为炎性，蛋白 >30 g/L、比重 >1.018、细胞多、混浊、Rivalta(+)可自凝；漏出液为非炎性，清亮、蛋白低、Rivalta(-)。',
  },
  {
    keywords: ['脓肿', '蜂窝织炎'],
    title: '易混淆对比：脓肿 vs 蜂窝织炎',
    compare: '脓肿由金葡菌引起（血浆凝固酶），局限有脓腔、界清；蜂窝织炎由溶血性链球菌引起（透明质酸酶/链激酶），弥漫无脓腔、界不清。',
  },
  {
    keywords: ['癌', '肉瘤', '淋巴道转移', '血道转移'],
    title: '易混淆对比：癌 vs 肉瘤',
    compare: '癌源于上皮组织，较常见、质硬灰白、多经淋巴道转移；肉瘤源于间叶组织，多见于青少年、鱼肉状、多经血道转移。',
  },
  {
    keywords: ['槟榔肝', '肺淤血', '肝淤血'],
    title: '易混淆对比：左心衰 vs 右心衰淤血部位',
    compare: '左心衰 → 肺静脉回流受阻 → 肺淤血（可见心衰细胞）；右心衰 → 体循环淤血 → 慢性肝淤血（槟榔肝）与下肢水肿。',
  },
  // 生理学高频易混淆对照
  {
    keywords: ['负反馈', '正反馈'],
    title: '易混淆对比：负反馈 vs 正反馈经典实例',
    compare: '负反馈维持稳态（减压反射、体温调节、血糖调节）；正反馈加速完成过程（排尿、排便、分娩、血液凝固、动作电位 Na⁺ 内流）。',
  },
  {
    keywords: ['静息电位', '动作电位', '去极化', '超极化'],
    title: '易混淆对比：静息电位 vs 动作电位离子机制',
    compare: '静息电位主要由 K⁺ 外流形成；动作电位上升支由 Na⁺ 快速内流形成，下降支（复极化）由 K⁺ 外流形成；钠泵负责长期维持膜内外浓度差。',
  },
  {
    keywords: ['晶体渗透压', '胶体渗透压'],
    title: '易混淆对比：血浆晶体渗透压 vs 胶体渗透压',
    compare: '晶体渗透压（主要 Na⁺/Cl⁻）占绝大部分，维持细胞内外水平衡；胶体渗透压（主要白蛋白）数值虽小，但决定血管内外水平衡、防止组织水肿。',
  },
  {
    keywords: ['肺活量', '时间肺活量', '肺泡通气量'],
    title: '易混淆对比：肺活量 vs 时间肺活量 vs 肺泡通气量',
    compare: '肺活量不限时间，反映最大通气潜力；时间肺活量（FEV₁）反映气道阻力与通气速度；肺泡通气量 = (潮气量 - 无效腔) × 呼吸频率，深慢呼吸效率更高。',
  },
  {
    keywords: ['ADH', '抗利尿激素', '醛固酮'],
    title: '易混淆对比：抗利尿激素 (ADH) vs 醛固酮',
    compare: 'ADH（下丘脑合成、神经垂体释放）增加远曲小管与集合管对水的通透性（保水）；醛固酮（肾上腺皮质球状带分泌）促进远曲小管与集合管保 Na⁺、排 K⁺。',
  },
];

export function matchConfusionNote(text: string): { title: string; compare: string } | null {
  for (const item of CONFUSION_PAIRS) {
    if (item.keywords.some((kw) => text.includes(kw))) {
      return { title: item.title, compare: item.compare };
    }
  }
  return null;
}
