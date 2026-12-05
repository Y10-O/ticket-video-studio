import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicAssetsVersion = '20260517'
const publicAssetsCacheControl = 'public, max-age=0, must-revalidate'
const sourceDebug = process.env.NODE_ENV === 'development' && process.env.AITO_LOCAL_DEBUG === '1'
const ossUrl = process.env.NEXT_PUBLIC_OSS_URL || (sourceDebug ? 'http://localhost:8080/oss' : undefined)
const ossProxy = process.env.NEXT_PUBLIC_OSS_URL_PROXY || (sourceDebug ? '/oss' : undefined)

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 本地一键调试预热侧边栏后，保留页面供稍后首次切换使用。
  ...(sourceDebug
    ? {
        onDemandEntries: { maxInactiveAge: 30 * 60_000 },
        env: { NEXT_PUBLIC_OSS_URL: ossUrl, NEXT_PUBLIC_OSS_URL_PROXY: ossProxy },
      }
    : {}),
  images: {
    unoptimized: true,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
      exclude: path.resolve(__dirname, 'src/assets/svgs/plat'),
    })

    config.module.rules.push({
      test: /\.svg$/,
      include: path.resolve(__dirname, 'src/assets/svgs/plat'),
      type: 'asset/resource',
    })

    return config
  },
  reactStrictMode: false,
  experimental: {
    // Image model tests may take up to two minutes behind the local API proxy.
    ...(process.env.AITO_LOCAL_DEBUG === '1' ? { proxyTimeout: 130000 } : {}),
    forceSwcTransforms: true,
    outputFileTracingRoot: undefined,
    optimizePackageImports: [
      'lucide-react',
      'antd',
      '@ant-design/icons',
      'lodash',
      'react-icons',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-avatar',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-collapsible',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-hover-card',
      '@radix-ui/react-label',
      '@radix-ui/react-popover',
      '@radix-ui/react-progress',
      '@radix-ui/react-radio-group',
      '@radix-ui/react-scroll-area',
      '@radix-ui/react-select',
      '@radix-ui/react-slider',
      '@radix-ui/react-switch',
      '@radix-ui/react-tabs',
      '@radix-ui/react-tooltip',
    ],
  },
  ...(process.platform !== 'win32' || process.env.NEXT_STANDALONE === '1'
    ? { output: 'standalone' }
    : {}), // Disabled on non-elevated Windows to avoid EPERM symlink issues; Docker/Linux builds keep standalone
  productionBrowserSourceMaps: process.env.NEXT_PUBLIC_EVN === 'dev',
  rewrites: async () => {
    const rewrites = []

    if (ossProxy && ossUrl) {
      rewrites.push({
        source: `${ossProxy.replace(/\/+$/, '')}/:path*`,
        destination: `${ossUrl.replace(/\/+$/, '')}/:path*`,
      })
    }

    // 存在 NEXT_PUBLIC_PROXY_URL 则代理，本地直连 用
    // 如：NEXT_PUBLIC_PROXY_URL = http://localhost:8080
    if (process.env.NODE_ENV === 'development' && process.env.AITO_LOCAL_DEBUG === '1') {
      const ai = process.env.AITO_SOURCE_AI_URL || 'http://127.0.0.1:3010'
      const server = process.env.AITO_SOURCE_SERVER_URL || 'http://127.0.0.1:3002'
      rewrites.push(
        { source: '/api/ai/:path*', destination: ai + '/ai/:path*' },
        { source: '/api/agent/:path*', destination: ai + '/agent/:path*' },
        { source: '/api/:path*', destination: server + '/:path*' },
        { source: '/health', destination: server + '/health' },
      )
    }
    else if (process.env.NEXT_PUBLIC_PROXY_URL) {
      rewrites.push({
        source: `/api/:path*`,
        destination: `${process.env.NEXT_PUBLIC_PROXY_URL}/api/:path*`,
      })
      rewrites.push({
        source: `/health`,
        destination: `${process.env.NEXT_PUBLIC_PROXY_URL}/health`,
      })
    }
    return rewrites
  },
  redirects: async () => {
    return [
      {
        source: '/assets/:path*',
        missing: [{ type: 'query', key: 'v' }],
        destination: `/assets/:path*?v=${publicAssetsVersion}`,
        permanent: false,
      },
    ]
  },
}

const CorsHeaders = [
  { key: 'Access-Control-Allow-Credentials', value: 'true' },
  { key: 'Access-Control-Allow-Origin', value: '*' },
  {
    key: 'Access-Control-Allow-Methods',
    value: '*',
  },
  {
    key: 'Access-Control-Allow-Headers',
    value: '*',
  },
  {
    key: 'Access-Control-Max-Age',
    value: '86400',
  },
]

nextConfig.headers = async () => {
  return [
    {
      source: '/api/:path*',
      headers: CorsHeaders,
    },
    {
      source: '/assets/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: publicAssetsCacheControl,
        },
      ],
    },
    {
      // 为所有页面添加 SEO 相关的 headers
      source: '/:path*',
      headers: [
        {
          key: 'Content-Signal',
          value: 'search=yes, ai-train=yes', // 注意：逗号后面有空格，这是正确的语法
        },
      ],
    },
  ]
}

export default nextConfig
