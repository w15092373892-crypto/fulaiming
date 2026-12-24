import { useEffect, useState } from 'react';

export type ThemeId =
  | 'sage'
  | 'peach'
  | 'sea'
  | 'matcha'
  | 'lavender'
  | 'oat'
  | 'charcoal'
  | 'forest';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  desc: string;
  isDark: boolean;
  bgPreview: string;
  accentPreview: string;
  softPreview: string;
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'sage',
    name: '松石暖纸',
    desc: '经典莫兰迪鼠尾草绿（默认）',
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
    id: 'sea',
    name: '雾霾海盐',
    desc: '安静清爽的莫兰迪灰蓝',
    isDark: false,
    bgPreview: '#F6F8FA',
    accentPreview: '#48718E',
    softPreview: '#EAF1F6',
  },
  {
    id: 'matcha',
    name: '抹茶拿铁',
    desc: '温润浅绿与米黄纸张感',
    isDark: false,
    bgPreview: '#F8F9F2',
    accentPreview: '#63824A',
    softPreview: '#EFF4E8',
  },
  {
    id: 'lavender',
    name: '薰衣草雾',
    desc: '温柔轻盈的淡紫灰学术风',
    isDark: false,
    bgPreview: '#F9F8FC',
    accentPreview: '#74629B',
    softPreview: '#F1EDF8',
  },
  {
    id: 'oat',
    name: '燕麦摩卡',
    desc: '复古暖咖羊皮纸阅读感',
    isDark: false,
    bgPreview: '#FAF6F1',
    accentPreview: '#8D684C',
    softPreview: '#F4EDE6',
  },
  {
    id: 'charcoal',
    name: '炭灰护眼夜',
    desc: '深炭灰配柔和浅鼠尾草绿',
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
];

const THEME_KEY = 'naifrog_theme_v2';

export function useTheme() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_KEY) as ThemeId | null;
    if (saved && THEMES.some((t) => t.id === saved)) return saved;
    return 'sage'; // 默认强制「松石暖纸」日间模式，避免首次打开变黑
  });

  const currentTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeId);
    root.classList.toggle('dark', currentTheme.isDark);
    localStorage.setItem(THEME_KEY, themeId);
  }, [themeId, currentTheme.isDark]);

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === themeId);
    setThemeId(THEMES[(idx + 1) % THEMES.length].id);
  };

  return { themeId, setThemeId, currentTheme, themes: THEMES, cycleTheme };
}
