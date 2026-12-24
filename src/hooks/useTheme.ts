import { useEffect, useState } from 'react';

export type ThemeId =
  | 'sage'
  | 'peach'
  | 'sea'
  | 'matcha'
  | 'lavender'
  | 'oat'
  | 'sakura'
  | 'apricot'
  | 'celadon'
  | 'xmas-day'
  | 'charcoal'
  | 'forest'
  | 'aurora'
  | 'xmas-night';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  desc: string;
  isDark: boolean;
  isFestive?: boolean;
  bgPreview: string;
  accentPreview: string;
  softPreview: string;
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'xmas-day',
    name: '圣诞松果红',
    desc: '平安夜限定 · 暖雪松果红金',
    isDark: false,
    isFestive: true,
    bgPreview: '#FCF8F4',
    accentPreview: '#B54144',
    softPreview: '#FBEEEE',
  },
  {
    id: 'xmas-night',
    name: '平安夜壁炉',
    desc: '平安夜限定 · 暖金壁炉夜读',
    isDark: true,
    isFestive: true,
    bgPreview: '#171615',
    accentPreview: '#DF9E4B',
    softPreview: '#382B22',
  },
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
const SNOW_KEY = 'naifrog_snow_v1';

export function isChristmasSeason(): boolean {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return m === 12 && d >= 23 && d <= 27;
}

export function useTheme() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_KEY) as ThemeId | null;
    if (saved && THEMES.some((t) => t.id === saved)) return saved;
    // 平安夜/圣诞期间首次访问默认惊喜开启「圣诞松果红」，平时默认「松石暖纸」
    return isChristmasSeason() ? 'xmas-day' : 'sage';
  });

  const [snowEnabled, setSnowEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(SNOW_KEY);
    if (saved !== null) return saved === '1';
    return isChristmasSeason();
  });

  const currentTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeId);
    root.classList.toggle('dark', currentTheme.isDark);
    localStorage.setItem(THEME_KEY, themeId);
  }, [themeId, currentTheme.isDark]);

  useEffect(() => {
    localStorage.setItem(SNOW_KEY, snowEnabled ? '1' : '0');
  }, [snowEnabled]);

  const selectTheme = (id: ThemeId) => {
    setThemeId(id);
    // 选圣诞皮肤时自动轻启飘雪
    if (id === 'xmas-day' || id === 'xmas-night') {
      setSnowEnabled(true);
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
    snowEnabled,
    setSnowEnabled,
  };
}
