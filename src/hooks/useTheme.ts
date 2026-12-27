import { useEffect, useState } from 'react';

export type ThemeId =
  | 'ny-cinnabar'
  | 'ny-firework'
  | 'ny-plum'
  | 'ny-amber'
  | 'sage'
  | 'peach'
  | 'sakura'
  | 'lavender'
  | 'sea'
  | 'celadon'
  | 'matcha'
  | 'apricot'
  | 'oat'
  | 'charcoal'
  | 'forest'
  | 'aurora';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  desc: string;
  isDark: boolean;
  isFestive?: boolean;
  bgPreview: string;
  accentPreview: string;
  softPreview: string;
  edgePreview?: string;
}

export const THEMES: ThemeMeta[] = [
  // ===== 2027 元旦限定收藏皮肤（4 套） =====
  {
    id: 'ny-cinnabar',
    name: '朱砂鎏金',
    desc: '元旦限定 · 宣纸朱砂金丝边',
    isDark: false,
    isFestive: true,
    bgPreview: '#FDF7F2',
    accentPreview: '#B83B3A',
    softPreview: '#FCEEEF',
    edgePreview: '#C5912C',
  },
  {
    id: 'ny-firework',
    name: '跨年烟火夜',
    desc: '元旦限定 · 墨蓝夜空玫瑰金',
    isDark: true,
    isFestive: true,
    bgPreview: '#12131C',
    accentPreview: '#EBB95F',
    softPreview: '#2B2430',
    edgePreview: '#EBB95F',
  },
  {
    id: 'ny-plum',
    name: '岁朝梅雪',
    desc: '元旦限定 · 瓷白霜华胭脂梅',
    isDark: false,
    isFestive: true,
    bgPreview: '#F6F9FC',
    accentPreview: '#C44D66',
    softPreview: '#FBEFF2',
    edgePreview: '#C44D66',
  },
  {
    id: 'ny-amber',
    name: '琥珀新岁',
    desc: '元旦限定 · 酒红暖棕灯火金',
    isDark: true,
    isFestive: true,
    bgPreview: '#1B1413',
    accentPreview: '#F0B254',
    softPreview: '#362721',
    edgePreview: '#F0B254',
  },
  // ===== 清新日间莫兰迪（9 套） =====
  {
    id: 'sage',
    name: '松石暖纸',
    desc: '经典莫兰迪鼠尾草绿',
    isDark: false,
    bgPreview: '#FAF9F6',
    accentPreview: '#3D6B59',
    softPreview: '#ECF3F0',
  },
  {
    id: 'peach',
    name: '蜜桃奶油',
    desc: '呼应萌犬图标的腮红粉',
    isDark: false,
    bgPreview: '#FFF9F7',
    accentPreview: '#D16B78',
    softPreview: '#FCEEF0',
  },
  {
    id: 'sakura',
    name: '樱花初雪',
    desc: '清透温柔淡樱粉白',
    isDark: false,
    bgPreview: '#FDF8FA',
    accentPreview: '#C96A8B',
    softPreview: '#FCEEF3',
  },
  {
    id: 'lavender',
    name: '薰衣草雾',
    desc: '温柔轻盈淡紫灰学术风',
    isDark: false,
    bgPreview: '#F9F8FC',
    accentPreview: '#74629B',
    softPreview: '#F1EDF8',
  },
  {
    id: 'sea',
    name: '雾霾海盐',
    desc: '安静清爽莫兰迪灰蓝',
    isDark: false,
    bgPreview: '#F6F8FA',
    accentPreview: '#48718E',
    softPreview: '#EAF1F6',
  },
  {
    id: 'celadon',
    name: '青瓷月白',
    desc: '东方素雅青瓷松石调',
    isDark: false,
    bgPreview: '#F5F9F8',
    accentPreview: '#3A807A',
    softPreview: '#E8F4F2',
  },
  {
    id: 'matcha',
    name: '抹茶拿铁',
    desc: '温润嫩绿与米黄纸感',
    isDark: false,
    bgPreview: '#F8F9F2',
    accentPreview: '#63824A',
    softPreview: '#EFF4E8',
  },
  {
    id: 'apricot',
    name: '杏仁奶油',
    desc: '柔和暖杏晨光纸张感',
    isDark: false,
    bgPreview: '#FCF9F2',
    accentPreview: '#C57E38',
    softPreview: '#FBF1E4',
  },
  {
    id: 'oat',
    name: '燕麦摩卡',
    desc: '复古暖咖羊皮纸质感',
    isDark: false,
    bgPreview: '#FAF6F1',
    accentPreview: '#8D684C',
    softPreview: '#F4EDE6',
  },
  // ===== 护眼深色模式（3 套） =====
  {
    id: 'charcoal',
    name: '炭灰护眼夜',
    desc: '深炭灰配柔和浅松石绿',
    isDark: true,
    bgPreview: '#181A1B',
    accentPreview: '#6FA68E',
    softPreview: '#26332D',
  },
  {
    id: 'forest',
    name: '午夜松针',
    desc: '深墨绿静谧深夜阅读',
    isDark: true,
    bgPreview: '#111815',
    accentPreview: '#7BB99A',
    softPreview: '#1F3129',
  },
  {
    id: 'aurora',
    name: '极光夜幕',
    desc: '深靛蓝星夜护眼模式',
    isDark: true,
    bgPreview: '#121620',
    accentPreview: '#7DA3DC',
    softPreview: '#222F47',
  },
];

const THEME_KEY = 'naifrog_theme_v2';
const FX_KEY = 'naifrog_ny_fx_v1';

const LEGACY_THEME_MAP: Record<string, ThemeId> = {
  'xmas-day': 'ny-cinnabar',
  'xmas-night': 'ny-firework',
};

export function isNewYearSeason(): boolean {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return (m === 12 && d >= 26) || (m === 1 && d <= 5);
}

export function useTheme() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) {
      if (saved in LEGACY_THEME_MAP) return LEGACY_THEME_MAP[saved];
      if (THEMES.some((t) => t.id === saved)) return saved as ThemeId;
    }
    return isNewYearSeason() ? 'ny-cinnabar' : 'sage';
  });

  const [festiveFxEnabled, setFestiveFxEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(FX_KEY);
    if (saved !== null) return saved === '1';
    return isNewYearSeason();
  });

  const currentTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeId);
    root.setAttribute('data-festive', currentTheme.isFestive ? 'true' : 'false');
    root.classList.toggle('dark', currentTheme.isDark);
    localStorage.setItem(THEME_KEY, themeId);
  }, [themeId, currentTheme.isDark, currentTheme.isFestive]);

  useEffect(() => {
    localStorage.setItem(FX_KEY, festiveFxEnabled ? '1' : '0');
  }, [festiveFxEnabled]);

  const selectTheme = (id: ThemeId) => {
    setThemeId(id);
    const meta = THEMES.find((t) => t.id === id);
    if (meta?.isFestive) {
      setFestiveFxEnabled(true);
    }
  };

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === themeId);
    selectTheme(THEMES[(idx + 1) % THEMES.length].id);
  };

  return {
    themeId,
    setThemeId: selectTheme,
    currentTheme,
    themes: THEMES,
    cycleTheme,
    festiveFxEnabled,
    setFestiveFxEnabled,
  };
}
