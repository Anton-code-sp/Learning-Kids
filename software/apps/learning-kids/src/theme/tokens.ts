export const colors = {
  primary: '#2F6FE4',
  primaryDark: '#245CC0',
  yellow: '#FFD54A',
  yellowDark: '#F2C73A',
  bgTop: '#DCEEFF',
  bgBottom: '#FFFFFF',
  white: '#FFFFFF',
  text: '#1E2A4A',
  textMuted: '#6B7A99',
  green: '#3BB273',
  greenBg: '#DFF5E6',
  orange: '#F5A623',
  orangeBg: '#FFF1DC',
  gray: '#8A94A6',
  grayBg: '#EEF1F5',
  purple: '#8E5BE8',
  purpleSoft: '#EDE6FF',
  border: '#D9E5F6',
  cardShadow: '#9BB7E6',
  pink: '#E86BA8',
  peach: '#F7D9C9',
  lilac: '#E7DDF8',
  mint: '#DDF3E6',
};

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };

export const type = {
  title: { fontSize: 28, fontWeight: '800' as const, color: colors.text },
  subtitle: { fontSize: 16, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 14, fontWeight: '400' as const, color: colors.textMuted },
};
