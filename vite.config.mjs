import { fileURLToPath } from 'url'
import { resolve } from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig(({ mode }) => ({
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development')
  },
  resolve: {
    alias: [
      // Electron 内置模块不能在浏览器侧被打包，交给主进程注入的 require
      { find: /^electron$/, replacement: resolve(rootDir, 'vite/electron.js') },
      { find: /^@electron\/remote$/, replacement: resolve(rootDir, 'vite/electron-remote.js') },
      { find: '@', replacement: resolve(rootDir, 'src') }
    ],
    extensions: ['.js', '.jsx', '.json']
  },
  optimizeDeps: {
    exclude: ['electron', '@electron/remote']
  },
  server: {
    port: 8080,
    strictPort: true
  },
  preview: {
    port: 8080,
    strictPort: true
  },
  plugins: [
    react({ include: /\.[jt]sx?$/ }),
    tailwindcss(),
    {
      // Electron 生产环境从 file:// 加载 dist，输出单文件 classic script 避免模块 CORS 问题
      name: 'magpie-electron-file-protocol',
      apply: 'build',
      enforce: 'post',
      transformIndexHtml(html) {
        let out = html
          .replace(/<script\b([^>]*)\btype="module"([^>]*)>/gi, '<script$1$2>')
          .replace(/\s+crossorigin(?:="[^"]*")?/gi, '')
          .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/gi, '')
        // classic script 在 head 会早于 body 解析执行，setTheme 读 document.body 时为 null；
        // 把打包脚本挪到 body 末尾，保证 DOM 就绪后再跑
        const scriptMatch = out.match(/<script\b[^>]*src=[^>]*>\s*<\/script>/i)
        if (scriptMatch) {
          out = out.replace(scriptMatch[0], '').replace('</body>', `${scriptMatch[0]}\n  </body>`)
        }
        return out
      }
    }
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'chrome108',
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
    rolldownOptions: {
      output: {
        format: 'iife'
      }
    }
  }
}))
