import type { ThemeConfig } from 'antd'

const buttonBase = {
  borderRadius: 2,
  controlHeight: 40,
  paddingInline: 15,
  contentFontSize: 14,
  fontWeight: 400,
  textHoverBg: 'rgba(0, 0, 0, 0.06667)',
  textTextActiveColor: 'var(--primary)',
  primaryShadow: 'none',
  defaultShadow: 'none',
}

/** App bar buttons: inherit the bar's text colour, brand colour on hover. */
export const menuButtonTheme: ThemeConfig = {
  components: {
    Button: {
      ...buttonBase,
      textTextColor: 'rgba(0, 0, 0, 0.87)',
      textTextHoverColor: 'var(--primary)',
      // The old app bar showed disabled buttons (download/print before the PDF
      // loads) in the normal text colour, not greyed out
      colorTextDisabled: 'rgba(0, 0, 0, 0.87)',
    },
  },
}

/** Toolbar buttons at the bottom of the document: black text. */
export const toolbarButtonTheme: ThemeConfig = {
  components: {
    Button: {
      ...buttonBase,
      textTextColor: 'var(--body-color)',
      textTextHoverColor: 'var(--body-color)',
      textTextActiveColor: 'var(--body-color)',
    },
  },
}
