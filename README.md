# vuepress-theme-track

为中文使用手册设计的 VuePress 2 主题，使用 Vue 3 和 TypeScript 编写。支持全文搜索、章节导航、分级页内目录、阅读位置恢复、插图放大、深浅色切换和 B 站视频按需加载。

配套站点为 [Track-site](https://github.com/ChiMaMe-bean/Track-site)。站点提供内容、导航和页面组件，主题负责布局与交互。

## 本地开发

使用 Node.js 22 和 pnpm 10。将两个仓库放在同一个父目录下，保留以下目录名。

```text
项目目录/
├── Track-site/
└── vuepress-theme-track/
```

在 `vuepress-theme-track` 根目录执行以下命令。主题通过配套站点预览。

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm --dir ../Track-site install --frozen-lockfile
pnpm --dir ../Track-site typecheck
pnpm --dir ../Track-site dev
```

修改组件或样式后，在站点中查看效果。修改主题入口后，重启开发服务。需要验证静态构建时，先停止预览，再执行 `pnpm --dir ../Track-site build`。

## 在站点中接入

站点的 `package.json` 使用 `"vuepress-theme-track": "link:../vuepress-theme-track"` 引用主题。主题直接导出 TypeScript 源码，无需发布到 npm 或预先打包。

VuePress 加载配置时会将链接的主题包交给 Node.js 解析。配套站点使用 `tsx` 加载主题入口，以下为 [站点配置](https://github.com/ChiMaMe-bean/Track-site/blob/main/src/.vuepress/config.ts) 中与主题接入有关的部分。

```ts
import { resolve } from 'node:path'
import { tsImport } from 'tsx/esm/api'
import { defineUserConfig } from 'vuepress'
import { viteBundler } from '@vuepress/bundler-vite'

const { trackTheme }: typeof import('vuepress-theme-track') =
  await tsImport('vuepress-theme-track', import.meta.url)

export default defineUserConfig({
  bundler: viteBundler({
    viteOptions: {
      resolve: { dedupe: ['vue', 'vuepress'] },
      ssr: { noExternal: ['vuepress-theme-track'] },
    },
  }),
  theme: trackTheme({ site: resolve('src/.vuepress/site.ts') }),
})
```

## 站点接口

`site` 接收站点模块的绝对路径。主题通过 `@track-site` 加载该模块，所需的具名导出由 [TrackSite](src/types.ts) 定义。站点可从 `vuepress-theme-track/types` 导入 `TrackSite` 和 `SearchEntry` 类型。

| 导出 | 用途 |
| --- | --- |
| `Home`、`Download`、`ChapterLinks`、`Footer` | 首页、下载页、章节列表和页脚组件 |
| `brand`、`logo`、`downloadPath`、`github` | 站名、图标路径、下载页路径和 GitHub 仓库地址 |
| `navigation` | 按显示顺序排列的 `[文字, 路径]` 数组 |
| `currentLink(path)` | 根据当前页面返回需要高亮的导航路径 |
| `orderChapters(pages)` | 从页面索引中筛选章节，按阅读顺序返回结果 |

站内路径以 `/` 开头，省略站点的 `base` 前缀。主题在构建和预览时生成 `@temp/search.js`，默认导出包含 `title`、`path`、`text` 的页面索引。

## 源码入口

- [index.ts](src/index.ts) 注册主题、Markdown 扩展和搜索索引。
- [client.ts](src/client.ts) 注册页面布局、视频组件和客户端行为。
- [Layout.vue](src/Layout.vue) 处理导航、搜索、目录和图片预览。
- [reading.ts](src/reading.ts) 同步小节锚点并恢复刷新前的阅读位置。
