export const themes = {
 calm: {primary:'#176B5B',accent:'#F2B878',light:'#F7F5EF',dark:'#142421',ink:'#203A35'},
 bright: {primary:'#A74719',accent:'#F3D77B',light:'#FFF8EE',dark:'#251D18',ink:'#3B3029'},
 focus: {primary:'#315FA8',accent:'#EABF70',light:'#F3F6FC',dark:'#152135',ink:'#20314D'},
 creative: {primary:'#6950A1',accent:'#EFB18C',light:'#F8F4FC',dark:'#221B30',ink:'#352C47'}
} as const;
export type ThemeId = keyof typeof themes;
export type Appearance = 'light' | 'dark' | 'system';
export const defaultPreferences = {theme:'calm' as ThemeId, appearance:'system' as Appearance};
