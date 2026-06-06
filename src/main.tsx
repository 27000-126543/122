import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, App as AntdApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { extend } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer, Bloom, DepthOfField, Vignette, Noise } from '@react-three/postprocessing'
import App from './App'
import './index.css'

extend({
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
  ShaderMaterial: THREE.ShaderMaterial,
  Line: THREE.Line,
  LineSegments: THREE.LineSegments,
  Points: THREE.Points,
  InstancedMesh: THREE.InstancedMesh,
  LOD: THREE.LOD,
})

const theme = {
  token: {
    colorPrimary: '#00D4FF',
    colorSuccess: '#34C759',
    colorWarning: '#FF9500',
    colorError: '#FF3B30',
    colorInfo: '#00D4FF',
    borderRadius: 8,
    colorBgContainer: 'rgba(10, 22, 40, 0.9)',
    colorBgElevated: 'rgba(10, 22, 40, 0.95)',
    colorText: 'rgba(255, 255, 255, 0.95)',
    colorTextSecondary: 'rgba(255, 255, 255, 0.65)',
    colorTextTertiary: 'rgba(255, 255, 255, 0.45)',
    colorBorder: 'rgba(0, 212, 255, 0.3)',
    colorBorderSecondary: 'rgba(0, 212, 255, 0.15)',
    fontFamily: '"Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
  },
  components: {
    Layout: {
      bodyBg: 'transparent',
      headerBg: 'rgba(10, 22, 40, 0.9)',
      siderBg: 'rgba(10, 22, 40, 0.95)',
    },
    Menu: {
      darkItemBg: 'transparent',
      darkSubMenuItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(0, 212, 255, 0.2)',
      darkItemSelectedColor: '#00D4FF',
      darkColor: 'rgba(255, 255, 255, 0.65)',
      darkColorHover: '#00D4FF',
      darkBg: 'transparent',
    },
    Table: {
      headerBg: 'rgba(0, 212, 255, 0.1)',
      headerColor: '#00D4FF',
      rowHoverBg: 'rgba(0, 212, 255, 0.05)',
      borderColor: 'rgba(0, 212, 255, 0.1)',
      colorText: 'rgba(255, 255, 255, 0.85)',
    },
    Card: {
      colorBgContainer: 'rgba(10, 22, 40, 0.8)',
      colorBorderSecondary: 'rgba(0, 212, 255, 0.2)',
    },
    Modal: {
      headerBg: 'transparent',
      contentBg: 'rgba(10, 22, 40, 0.95)',
      maskBg: 'rgba(0, 0, 0, 0.8)',
    },
    Input: {
      colorBgContainer: 'rgba(0, 0, 0, 0.3)',
      colorBorder: 'rgba(0, 212, 255, 0.3)',
      colorPrimaryHover: '#00D4FF',
      activeBorderColor: '#00D4FF',
    },
    Select: {
      colorBgContainer: 'rgba(0, 0, 0, 0.3)',
      colorBorder: 'rgba(0, 212, 255, 0.3)',
      colorPrimaryHover: '#00D4FF',
      activeBorderColor: '#00D4FF',
      optionSelectedBg: 'rgba(0, 212, 255, 0.2)',
    },
    Button: {
      colorPrimary: '#00D4FF',
      colorPrimaryHover: '#00b4d8',
      colorPrimaryActive: '#0096c7',
      controlHeight: 36,
    },
  },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={zhCN} theme={theme}>
      <AntdApp>
        <App />
      </AntdApp>
    </ConfigProvider>
  </StrictMode>,
)
