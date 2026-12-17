# 图片转 SVG：落地页与本地原型

## 落地页

打开[中文页](http://127.0.0.1:5194/zh/image-to-svg)或[英文页](http://127.0.0.1:5194/en/image-to-svg)。页面只介绍产品、承接上传，自身不转换也不扣费。所有文案按正式产品流程写：WisPaper 以 Nano Banana 3 为基座模型，在服务器上解析图片，按原图的布局、配色和文字重绘为 SVG；预览免费，确认后用积分下载。

主要场景是：从期刊论文截图 → 用图片转 SVG 转换 → 在 Illustrator、Inkscape 或 Figma 里改配色、补细节。使用步骤、选图指南和 FAQ 都按这条路径写，并提醒用户截图前把 PDF 放大到 200% 左右、引用他人论文的图时遵守版权要求并注明出处。

H1 中的模型名用不换行的 `span` 包住，「Nano Banana 3」始终在同一行。

- **上传**：点「上传图片」或拖入 JPG、PNG。落地页先检查格式、16 MB 和 1,200 万像素的上限，再把文件暂存在本浏览器，带着 `#image=…` 打开 `/app/tools/png-to-svg`。正式接入时，未登录用户在这一步先登录，登录后用同一份暂存文件继续，不需要重新选图。
- **科研绘图案例**：首屏上传区下方展示三张平台选取的 SVG 成品。点击案例可放大查看并复制示例提示词，点击「查看全部」可进入[SVG 案例集合页](http://127.0.0.1:5194/zh/image-to-svg/examples)。`#compare` 仍指向首屏上传区。
- **结构化数据**：`WebApplication`、`BreadcrumbList`、`HowTo`（截图、上传、预览下载、下载后编辑）、`FAQPage`（5 问）。分享图为 `public/feature-seo/image-to-svg.webp`（1200 × 630）。
- **商标说明**：FAQ 下方写明 Nano Banana 属于 Google，WisPaper 与 Google 无隶属关系。

待产品确认的值集中在 `src/components/image-to-svg/content.ts`：

| 常量 | 当前值 | 说明 |
|---|---|---|
| `modelName` | `Nano Banana 3` | 需和官方叫法核对，改这里即可全站同步 |
| `previewCost` | 5,000 | 本地原型首次下载单份 SVG 的模拟积分 |
| `svgToolPath` / `pptxToolPath` | `/app/tools/png-to-svg` / `/app/tools/png-to-pptx` | 与线上路由一致 |
| `figureToolPath` | `/app/tools/excel-to-figure` | 原型路由，线上路由待确认 |

## 工具页（原型）

在 `新学术搜索ver` 目录安装项目依赖后运行 `npm run dev -- --host 127.0.0.1 --port 5194`。以下链接使用这个端口。分享链接由本地开发服务模拟，只能在本机访问。静态站点可浏览和复制内置案例的示例提示词。

[图片转 SVG](http://127.0.0.1:5194/app/tools/png-to-svg) 在浏览器内模拟矢量描摹。上传或选择「体验示例」后，可选填提示词，再点「开始转换」。结果页仅预览成品。要修改矢量路径或标注，请下载后用矢量编辑器打开。旧路径 `/app/tools/image-to-svg`、`/app/tools/image-to-pptx` 仍可使用。

点击「支付并下载」后模拟扣费，同一结果再次下载不重复扣费。要评审积分不足的路径，可在单独的浏览器配置中打开 [Agent](http://127.0.0.1:5194/app/agent)，在原型控制台把「当前积分」设为「无可用积分 0」，再回到未付费的预览尝试下载。

## 分享个人结果

[图片转 SVG](http://127.0.0.1:5194/app/tools/png-to-svg) 和 [图片转 PPTX](http://127.0.0.1:5194/app/tools/png-to-pptx) 都可以从任务历史打开结果。右上角空心箭头表示未分享。点击后生成链接，箭头变为实心；再次打开同一条记录会沿用原链接。PPTX 编辑后可在分享浮层更新链接内容。取消分享后，原地址和预览图都不可用。

获得链接的人可以查看结果。链接不带原始文件、文件名或个人提示词，不进入案例库和站点地图。只查看任务历史不会生成分享链接。

## 维护科研绘图案例

从官网「资源 → [科研绘图案例](http://127.0.0.1:5194/zh/examples)」进入。打开[光路图](http://127.0.0.1:5194/zh/image-to-svg/examples/optics)或[时序信号分类流程](http://127.0.0.1:5194/en/image-to-pptx/examples/pipeline)可查看成品、复制示例提示词，再浏览三个相关案例。示例提示词由平台编写，不是用户的转换记录。

- 在 `src/components/image-share/catalog.ts` 维护案例和图注，`featuredIds` 单独控制两个工具首页的三张图及顺序。
- 在 `src/components/image-share/figurePrompts.ts` 按案例 ID 配置中英文示例提示词和三个相关案例 ID。`scripts/render-community.tsx` 的 `lead` 控制集合页顺序。
- 后续可按日从新论文中选图，核实来源与使用授权，制作示例并校对提示词，再选出首页展示项。原型使用内置素材，不自动抓取论文。

## 入口和任务交接

- [科研工具目录](http://127.0.0.1:5194/app/tools)分别提供「图片转 SVG」和「图片转 PPTX」。
- [学术 Agent](http://127.0.0.1:5194/app/agent) 输入框的「＋」可选择图片工具。
- 地址中的 `#image=…` 只在保存该图的浏览器中有效，不能用来跨设备分享图片。

## 正式接入

用 Nano Banana 3 的输出替换本地描摹，核对预览和下载内容是否一致；用服务端报价、余额与幂等下载凭据替换演示钱包。

本地漏斗沿用功能页的获取来源和会话标识，通过 `surface` 区分落地页、Tools 与 Agent。记录接收图片、预览就绪、确认下载和触发文件下载；事件不带文件名、图像内容或本地任务 ID。
