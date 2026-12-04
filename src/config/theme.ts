import type { ThemeConfig } from 'antd'

/**
 * antd theme of @oacore/core-ui 2.0.27 (its `customColors` and `antdTheme` exports),
 * copied value for value.
 *
 * Why a copy: core-ui ships as one bundle that does not tree-shake, so importing
 * `antdTheme` from '@core/core-ui' pulled the whole library (~230 KB gzipped)
 * into every reader page. Switch back to an import once core-ui publishes a
 * theme-only entry (e.g. '@oacore/core-ui/theme'); until then, keep this file
 * in step with core-ui's `src/types/theme.ts` when its theme changes.
 */
export const customColors = {
  primary: '#B75400',
  success: '#8BC34A',
  danger: '#C62828',
  textPrimary: '#616161',
  textSecondary: '#212121',
  textWhite: '#FFFFFF',
  textDisabled: '#9E9E9E',
} as const

export const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: customColors.primary,
    colorSuccess: customColors.success,
    colorError: customColors.danger,
    colorWarning: '#FF9800',
    colorInfo: '#2196F3',
    colorText: customColors.textSecondary,
    colorTextSecondary: customColors.textPrimary,
    colorTextDisabled: customColors.textDisabled,
    colorTextPlaceholder: customColors.textDisabled,
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBgLayout: '#F5F5F5',
    colorBorder: '#E0E0E0',
    colorBorderSecondary: '#F0F0F0',
    borderRadius: 2,
    borderRadiusLG: 8,
    borderRadiusSM: 4,
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeSM: 12,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    paddingXS: 8,
    controlHeight: 32,
    controlHeightLG: 40,
    controlHeightSM: 24,
  },
  components: {
    Button: {
      primaryColor: customColors.textWhite,
      dangerColor: customColors.textWhite,
      colorPrimary: customColors.primary,
      colorPrimaryHover: '#A04A00',
      colorPrimaryActive: '#D4620A',
      colorPrimaryBorder: 'transparent',
      paddingInline: 16,
      paddingBlock: 8,
      controlHeight: 32,
      algorithm: true,
      colorLink: customColors.primary,
      colorLinkHover: '#A04A00',
      colorLinkActive: '#D4620A',
      colorText: customColors.primary,
      defaultBg: 'transparent',
      defaultColor: customColors.primary,
      defaultBorderColor: customColors.primary,
      defaultHoverBg: 'rgba(0, 0, 0, 0.06666666666666667)',
      defaultHoverColor: customColors.primary,
      defaultHoverBorderColor: customColors.primary,
    },
    Tooltip: {
      colorBgSpotlight: '#000',
      colorTextLightSolid: '#FFF',
      borderRadius: 4,
      padding: 8,
      fontSize: 12,
    },
    Table: {
      headerBg: 'transparent',
      headerColor: customColors.textSecondary,
      rowHoverBg: '#F5F5F5',
      borderRadius: 2,
      borderRadiusLG: 2,
    },
    Form: {
      labelColor: customColors.textSecondary,
      itemMarginBottom: 16,
    },
    Input: {
      colorText: customColors.textSecondary,
      colorTextPlaceholder: customColors.textDisabled,
      borderRadius: 2,
      colorBorder: customColors.primary,
      controlHeight: 44,
      paddingInline: 14,
    },
    Select: {
      colorText: customColors.textSecondary,
      colorTextPlaceholder: customColors.textDisabled,
    },
    Card: {
      headerBg: 'transparent',
      colorBorderSecondary: '#F0F0F0',
      borderRadius: 5,
      borderRadiusLG: 2,
    },
    Menu: {
      itemColor: '#757575',
      itemSelectedColor: customColors.primary,
      itemSelectedBg: '#FFF3E0',
      itemHoverBg: '#f5f5f5',
      itemPaddingInline: 16,
      borderRadius: 2,
      colorBgElevated: '#fff',
      colorBorder: '#e0e0e0',
    },
    Dropdown: {
      colorBgElevated: '#fff',
      colorBorder: '#e0e0e0',
      borderRadius: 2,
      paddingBlock: 8,
      algorithm: true,
    },
    Typography: {
      titleMarginBottom: '0.5em',
      titleMarginTop: '1.2em',
    },
    Tabs: {
      itemColor: customColors.primary,
      itemSelectedColor: '#FFFFFF',
      itemHoverColor: '#A04A00',
      inkBarColor: 'transparent',
      cardBg: 'transparent',
      borderRadius: 0,
      margin: 24,
      cardHeight: 26,
    },
  },
}
