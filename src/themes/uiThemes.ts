import type { GameLanguage } from '../GameSettingsContext';
import { tr } from '../i18n';

export type UiThemeId =
  | 'default'
  | 'akane'
  | 'fuji'
  | 'benibana'
  | 'shiso'
  | 'sumi'
  | 'sky_0647';

export interface UiThemeDefinition {
  id: UiThemeId;
  code: string;
  label: {
    en: string;
    es: string;
    ja: string;
  };
  subtitle: {
    en: string;
    es: string;
    ja: string;
  };
  swatches: [string, string, string, string];
  gradientCss: string;
}

export const UI_THEMES: UiThemeDefinition[] = [
  {
    id: 'default',
    code: '00',
    label: {
      en: 'Gym Chalk',
      es: 'Pizarra clásica',
      ja: 'チョーク定番',
    },
    subtitle: {
      en: 'Default court & paper',
      es: 'Pista y papel clásico',
      ja: 'デフォルト配色',
    },
    swatches: ['#2b2724', '#36302b', '#e11d48', '#f5f0e6'],
    gradientCss: 'linear-gradient(180deg, #1e1b18 0%, #2b2724 45%, #36302b 75%, #e11d48 100%)',
  },
  {
    id: 'akane',
    code: '01',
    label: {
      en: 'Akane',
      es: 'Akane',
      ja: '茜 · Akane',
    },
    subtitle: {
      en: 'Madder root',
      es: 'Raíz de rubia',
      ja: '茜色',
    },
    swatches: ['#DCD7D8', '#F44F62', '#382442', '#111327'],
    gradientCss: 'linear-gradient(180deg, #DCD7D8 0%, #F44F62 42%, #382442 63%, #111327 100%)',
  },
  {
    id: 'fuji',
    code: '02',
    label: {
      en: 'Fuji',
      es: 'Fuji',
      ja: '藤 · Fuji',
    },
    subtitle: {
      en: 'Wisteria',
      es: 'Glicina',
      ja: '藤色',
    },
    swatches: ['#463D62', '#8A7FA9', '#C5BBD4', '#EEDCDE'],
    gradientCss: 'linear-gradient(180deg, #463D62 0%, #8A7FA9 33%, #C5BBD4 66%, #EEDCDE 100%)',
  },
  {
    id: 'benibana',
    code: '03',
    label: {
      en: 'Benibana',
      es: 'Benibana',
      ja: '紅花 · Benibana',
    },
    subtitle: {
      en: 'Safflower',
      es: 'Cártamo',
      ja: '紅花色',
    },
    swatches: ['#552438', '#BE4155', '#EE8577', '#F3CFAC'],
    gradientCss: 'linear-gradient(180deg, #552438 0%, #BE4155 35%, #EE8577 59%, #F3CFAC 100%)',
  },
  {
    id: 'shiso',
    code: '04',
    label: {
      en: 'Shiso',
      es: 'Shiso',
      ja: '紫蘇 · Shiso',
    },
    subtitle: {
      en: 'Shiso leaf',
      es: 'Hoja de shiso',
      ja: '紫蘇色',
    },
    swatches: ['#E5DADF', '#C493AB', '#8B4F72', '#3F2847'],
    gradientCss: 'linear-gradient(180deg, #E5DADF 0%, #C493AB 28%, #8B4F72 63%, #3F2847 100%)',
  },
  {
    id: 'sumi',
    code: '05',
    label: {
      en: 'Sumi',
      es: 'Sumi',
      ja: '墨 · Sumi',
    },
    subtitle: {
      en: 'Soot ink',
      es: 'Tinta de hollín',
      ja: '墨色',
    },
    swatches: ['#222525', '#51595B', '#A2A8A4', '#E5E3D9'],
    gradientCss: 'linear-gradient(180deg, #222525 0%, #51595B 39%, #A2A8A4 71%, #E5E3D9 100%)',
  },
  {
    id: 'sky_0647',
    code: '06',
    label: {
      en: 'First Light',
      es: 'Alba 06:47',
      ja: '暁 · First Light',
    },
    subtitle: {
      en: 'sky_hours 06:47',
      es: 'sky_hours 06:47',
      ja: 'sky_hours 06:47',
    },
    swatches: ['#4B5E9C', '#A58CB8', '#F2A7A0', '#FFD3A5'],
    gradientCss: 'linear-gradient(180deg, #4B5E9C 0%, #A58CB8 33%, #F2A7A0 67%, #FFD3A5 100%)',
  },
];

export const VALID_UI_THEME_IDS: ReadonlySet<UiThemeId> = new Set(
  UI_THEMES.map((theme) => theme.id)
);

export function getUiThemeLabel(theme: UiThemeDefinition, language: GameLanguage): string {
  return tr(language, theme.label.en, theme.label.es, theme.label.ja);
}

export function getUiThemeSubtitle(theme: UiThemeDefinition, language: GameLanguage): string {
  return tr(language, theme.subtitle.en, theme.subtitle.es, theme.subtitle.ja);
}
