# vuepress-theme-track

面向中文使用手册的 VuePress 2 主题，提供全文搜索、章节导航、页内目录、插图放大、深浅色切换和 B 站视频按需加载。

## 接入站点

使用 Vue 3.5、VuePress 2.0.0-rc.20 和 Vite。在主题目录执行 `pnpm install --frozen-lockfile` 和 `pnpm pack`，再在站点目录通过 `pnpm add <压缩包路径>` 安装生成的 `.tgz` 文件。

在站点的 `docs/.vuepress/config.js` 中配置主题。

```js
import { resolve } from 'node:path'
import { defineUserConfig } from 'vuepress'
import { viteBundler } from '@vuepress/bundler-vite'
import { trackTheme } from 'vuepress-theme-track'

export default defineUserConfig({
  bundler: viteBundler({
    viteOptions: { ssr: { noExternal: ['vuepress-theme-track'] } },
  }),
  theme: trackTheme({ site: resolve('docs/.vuepress/site.js') }),
})
```

## 站点模块

`site` 指向站点提供的客户端 ES 模块。模块需要提供以下具名导出。

| 导出 | 用途 |
| --- | --- |
| `Home`、`Download`、`ChapterLinks` | 首页、下载页和章节列表的 Vue 组件 |
| `brand`、`logo`、`downloadPath` | 站名、图标路径和下载页路径 |
| `footer` | 页脚左右两段文字组成的数组 |
| `navigation` | 每项为 `[文字, 路径]` 的导航数组，首页后五项为主导航 |
| `currentLink(path)` | 返回需要高亮的导航路径 |
| `orderChapters(pages)` | 接收含有 `title`、`path`、`text` 的页面数组，返回按阅读顺序排列的章节 |

站内路径以 `/` 开头，省略站点的 `base` 前缀。站点组件可通过 `@temp/search.js` 的默认导出读取页面索引。
