# 变速播放器（PWA）

一个可安装到 **iPad Air 5（iPadOS 26.5）** 主屏幕的网页应用：从本地相册选一个视频，以 **0.25×～4×** 任意速度播放，**变速不变调**，**不改动原始文件、不上传云端**。

---

## 功能

- 🎬 从「照片」图库选择单个视频（系统自带相册选择器）
- ⏩ 手动滑块（0.25×～4×，步进 0.05）+ 常用预设按钮（0.25/0.5/0.75/1/1.25/1.5/2/3/4×）
- 🎵 变速不变调：使用 Safari 原生 `HTMLMediaElement.preservesPitch`（iPadOS 17.2 起支持，26.5 完全支持）
- ▶️ 完整播放控制：播放/暂停、进度拖动、时间显示、静音、全屏、点击画面播放/暂停
- 💾 记忆上次速度；离线可用（Service Worker 缓存应用外壳）
- 🔒 纯本地播放，视频用 `ObjectURL` 载入，不会上传

---

## 在 iPad 上安装使用

PWA 需要 **HTTPS** 才能被安装（Service Worker 要求安全上下文）。推荐用免费静态托管，3 分钟搞定：

### 方式一：GitHub Pages（推荐，免费 HTTPS）

1. 新建一个 GitHub 仓库（如 `video-speed`），把本文件夹里的所有文件上传进去（网页端直接拖拽上传即可）。
2. 打开仓库 → **Settings → Pages**，`Source` 选 **Deploy from a branch**，分支选 `main`、目录 `/ (root)`，点 **Save**。
3. 等 1 分钟左右，页面会显示一个网址：`https://你的用户名.github.io/video-speed/`。
4. 在 iPad 上用 **Safari** 打开这个网址。
5. 点右上角 **分享按钮 →「添加到主屏幕」→ 添加**。
6. 回到主屏幕，点开「变速播放」图标，即可像原生 App 一样使用。

### 方式二：Netlify / Vercel / Cloudflare Pages

把本文件夹拖到它们的「部署新站点」即可，同样自动获得 HTTPS，再按上面第 4～6 步添加到主屏幕。

> 提示：也可以把文件放到任何已有的 HTTPS 静态服务器（如你自己的 Nginx/Caddy 站点）。

### 本地预览（仅调试，无法安装）

在电脑上本文件夹运行：
```bash
npx serve .
# 或
python -m http.server 8000
```
然后用 iPad Safari 访问 `http://电脑局域网IP:8000`。⚠️ 由于是 HTTP，**无法「添加到主屏幕」、Service Worker 不生效**，仅用于快速查看界面；正式使用请走上面的 HTTPS 托管。

---

## 文件结构

| 文件 | 作用 |
| --- | --- |
| `index.html` | 界面结构与语义 |
| `styles.css` | 深色移动端 UI |
| `app.js` | 选视频、变速、保持音调、播放控制 |
| `manifest.webmanifest` | PWA 清单（名称/图标/独立窗口） |
| `sw.js` | Service Worker（离线缓存应用外壳） |
| `favicon.svg` | 浏览器标签图标 |
| `icons/` | 192/512/180 尺寸 PNG 图标 |
| `make_icons.py` | 图标生成脚本（可重新生成图标） |

## 技术要点

- 选视频：`<input type="file" accept="video/*">` 在 iOS 上会唤起系统相册选择器。
- 载入：`URL.createObjectURL(file)` 生成本地 Blob URL，不经过网络。
- 变速不变调：`video.preservesPitch = true` + `video.playbackRate = 速度`。
  - 若浏览器不支持（极老的版本），页面顶部会提示「音调会随速度改变」，但仍可变速。
- 播放控制：自绘控制条 + `playsinline`（iPad 内联播放）。

## 隐私

视频只在本机内存中播放，不做任何上传、采集或修改。
