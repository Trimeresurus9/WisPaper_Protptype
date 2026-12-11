import type { Locale } from '../feature-seo/content';

export const modelName = 'Nano Banana 3';
// Price per SVG result, aligned with Image to PPTX (10,000 credits). Pending product confirmation.
export const previewCost = 10000;
export const previewCostLabel = previewCost.toLocaleString('en-US');
// Production routes of the two image tools.
export const svgToolPath = '/app/tools/png-to-svg';
export const pptxToolPath = '/app/tools/png-to-pptx';
export const figureToolPath = '/app/tools/excel-to-figure';

const m = modelName;

export const svgCopy = {
  zh: {
    name: '图片转 SVG',
    seoTitle: 'Nano Banana 转 SVG：AI 把 PNG、JPG 转成可编辑矢量图｜WisPaper',
    title: '用 ' + m + ' 把图片转成 SVG 矢量图',
    subtitle: '上传论文截图或其他 JPG、PNG，' + m + ' 会解析图片并按原样重绘为 SVG。预览免费，满意后再用积分下载。',
    landingSubtitle: '从期刊论文里截一张图上传，WisPaper 以 ' + m + ' 为基座模型解析图中的形状、箭头和文字，按原图的布局和配色重绘成 SVG。下载后在 Illustrator、Inkscape 或 Figma 里改配色、补细节。',
    seoDescription: '把期刊论文截图或任意 PNG、JPG 转成 SVG 矢量图。WisPaper 以 ' + m + ' 为基座模型解析图片，按原图的布局、配色和文字重绘，下载后可在 Illustrator、Inkscape、Figma 里改配色、补细节。',
    intake: {
      upload: '上传图片', agent: '在 WisPaper Agent 中使用', dropping: '松开以上传',
      dropTitle: '拖拽图片到此处', spec: ['PNG 或 JPG', '单张最多 16 MB、1,200 万像素'],
      opening: '正在打开图片转 SVG…',
    },
    steps: {
      title: '如何把图片转成 SVG',
      items: [
        { name: '截图并上传', text: '在期刊论文的 PDF 或网页里找到要用的图，放大后截图，上传 PNG 或 JPG（最大 16 MB、1,200 万像素）。' },
        { name: '解析并重绘', text: m + ' 解析图中的形状、连线和文字，按原图的布局和配色重绘为 SVG 路径和文本。生成期间可以离开，之后在任务历史里打开。' },
        { name: '核对后下载', text: '对照原图放大检查数字、下标和箭头，确认无误后下载 SVG。' },
        { name: '改配色、补细节', text: '在 Illustrator、Inkscape 或 Figma 里打开 SVG，换成自己的配色，补上箭头、标注或缺失的细节。' },
      ],
    },
    answer: {
      title: 'Nano Banana 能直接生成 SVG 吗？',
      paragraphs: [
        '不能。Nano Banana 是图像生成模型，输出的是 PNG、JPG 这类位图。位图由固定数量的像素组成，放大后边缘会模糊，图里的字也没法改。',
        'WisPaper 以 ' + m + ' 为基座模型，先解析图片里有哪些形状、连线和文字，再按原图重绘成 SVG，布局、配色和文字都与原图保持一致。它不是沿着像素描边，所以放大不会糊，文字也能改。',
        '期刊论文截图、Nano Banana 生成的图，或其他工具导出的 PNG、JPG，都可以这样转换。',
      ],
    },
    versus: {
      title: m + ' 重绘和传统图像描摹有什么不同？',
      head: ['', m + ' 重绘', '传统描摹'],
      note: '传统描摹指 Illustrator 的“图像描摹”、Inkscape 的“描摹位图”、potrace 等按颜色或明暗勾边的工具。',
      rows: [
        ['处理方式', '解析形状、连线和文字，再按原图重绘', '按颜色或明暗勾出色块的边界'],
        ['与原图一致', '保持原图的布局、配色和文字', '小字和细线容易变形或丢失'],
        ['文字', '重绘为 SVG 文本，可以改字', '变成轮廓色块，不能改字'],
        ['线条和箭头', '独立路径，可以单独选中、移动', '同色区域连成一块，难以拆开'],
        ['适合', '论文里的流程图、示意图、模型结构图', '图标、Logo、黑白线稿'],
      ],
    },
    guide: {
      sourceTitle: '哪些图片适合转成 SVG？',
      sources: [
        { kind: 'diagram', name: '论文里的流程图、示意图', advice: '边界清楚、颜色均匀的图最容易重绘。从 PDF 截图前先把页面放大到 200% 左右，分辨率越高，小字越准确。' },
        { kind: 'chart', name: '带小字、数值的图表', advice: '下载前放大对照原图，逐一核对数字、小字、刻度和箭头。手里有原始数据时，用作图软件直接导出 SVG 更准确。' },
        { kind: 'gradient', name: '照片、显微图像、连续渐变', advice: '照片的纹理和平滑过渡无法用路径还原，转成 SVG 也不会更清晰。直接用原图。' },
      ],
      useTitle: 'SVG 下载后怎么用？',
      uses: [
        { name: 'Adobe Illustrator', text: '直接打开，换配色、调线宽，补上箭头和标注，需要时另存为 EPS 或 PDF。' },
        { name: 'Inkscape', text: '免费开源，可以改文字、配色和路径，导出 PDF、EPS 或高分辨率 PNG。' },
        { name: 'Figma', text: '拖进画布即可编辑，方便统一配色，排进海报或幻灯片。' },
        { name: '期刊投稿', text: '期刊通常要求线条图使用矢量格式。按投稿指南导出 EPS、PDF 或 SVG，放大检查小字后再提交。' },
      ],
      usesNote: '改用其他论文里的图时，请遵守原刊的版权和转载要求，并注明出处。',
      formatTitle: '该下载 SVG、转 PPTX，还是保留原图？',
      formats: [
        { goal: '改配色、投稿或继续精修', advice: '下载 SVG。需要 EPS 或 PDF 时，在编辑软件里另存。' },
        { goal: '需要改字、挪箭头做幻灯片', advice: '用图片转 PPTX。转出的幻灯片可以改字、移动形状，在 PowerPoint 里直接编辑。' },
        { goal: '保留照片质感或精细纹理', advice: '直接使用原始 JPG 或 PNG，无需转换，也不会损失细节。' },
      ],
      upload: '上传图片', pptx: '打开图片转 PPTX',
    },
    faq: [
      { question: 'Nano Banana 能直接生成 SVG 吗？', answer: '不能，Nano Banana 输出的是 PNG、JPG 位图。WisPaper 以 ' + m + ' 为基座模型，把图片解析后重绘成 SVG，布局、配色和文字与原图保持一致。' },
      { question: '可以直接用期刊论文里的截图吗？', answer: '可以，这是最常见的用法。截图前把 PDF 放大到 200% 左右，小字会更准确。在自己的论文或报告里使用转换后的图时，请遵守原刊的版权要求并注明出处。' },
      { question: '生成的 SVG 文字能改吗？', answer: '能。识别出的文字会重绘为 SVG 文本，下载后可以在 Illustrator、Inkscape、Figma 里改字。很小或模糊的字可能识别出错，下载前请放大核对。' },
      { question: '支持哪些图片？上传有大小限制吗？', answer: '支持 JPG 和 PNG，每张最大 16 MB、不超过 1,200 万像素。论文截图、Nano Banana 或其他工具生成的图片都可以上传。' },
      { question: '图片会上传到服务器吗？', answer: '会。转换在服务器上完成：图片上传后由 ' + m + ' 解析并重绘成 SVG，结果保存在你的任务历史里。' },
    ],
    trademark: 'Nano Banana 是 Google 的图像模型名称，相关商标归 Google LLC 所有。WisPaper 是独立产品，与 Google 无隶属关系，也未获其背书。',
    related: { label: '相关工具', pptx: '图片转 PPTX', figure: '数据转科研图', all: '浏览全部科研工具' },
  },
  en: {
    name: 'Image to SVG',
    seoTitle: 'Nano Banana to SVG: Convert PNG and JPG to Editable Vectors with AI | WisPaper',
    title: 'Turn images into SVG vectors with ' + m,
    subtitle: 'Upload a paper screenshot or any JPG or PNG, and ' + m + ' analyzes it and redraws it faithfully as an SVG. Previewing is free; spend credits only when you download.',
    landingSubtitle: 'Upload a screenshot of a figure from a journal paper. WisPaper uses ' + m + ' as its base model to analyze the shapes, arrows and text, then redraws the figure as an SVG with the original layout and colors. Recolor and refine it in Illustrator, Inkscape or Figma.',
    seoDescription: 'Convert journal-paper screenshots or any PNG or JPG into SVG vectors. Built on ' + m + ', WisPaper analyzes the image and redraws it with the original layout, colors and text, ready to recolor and refine in Illustrator, Inkscape or Figma.',
    intake: {
      upload: 'Upload image', agent: 'Use in WisPaper Agent', dropping: 'Drop to upload',
      dropTitle: 'Drop your image here', spec: ['One PNG or JPG', 'Up to 16 MB and 12 megapixels'],
      opening: 'Opening Image to SVG…',
    },
    steps: {
      title: 'How to convert an image to SVG',
      items: [
        { name: 'Screenshot and upload', text: 'Find the figure in the paper’s PDF or web page, zoom in, take a screenshot and upload it as a PNG or JPG (up to 16 MB and 12 megapixels).' },
        { name: 'Analyze and redraw', text: m + ' analyzes the shapes, connectors and text and redraws them as SVG paths and text with the original layout and colors. You can leave and open the result later from your task history.' },
        { name: 'Check and download', text: 'Before downloading the SVG, zoom in and check numbers, subscripts and arrows against the original.' },
        { name: 'Recolor and refine', text: 'Open the SVG in Illustrator, Inkscape or Figma, apply your own colors, and add arrows, labels or missing details.' },
      ],
    },
    answer: {
      title: 'Can Nano Banana generate SVG files directly?',
      paragraphs: [
        'No. Nano Banana is an image model that outputs bitmaps such as PNG and JPG. A bitmap has a fixed number of pixels, so edges blur when you zoom in and the text can’t be edited.',
        'WisPaper uses ' + m + ' as its base model. It first works out which shapes, connectors and text the image contains, then redraws them as an SVG that keeps the original layout, colors and text. Because it doesn’t trace around pixels, the result stays sharp at any size and the text remains editable.',
        'Journal-paper screenshots, images made with Nano Banana, and PNGs or JPGs from other tools can all be converted this way.',
      ],
    },
    versus: {
      title: m + ' vs. traditional image tracing',
      head: ['', m + ' redraw', 'Traditional tracing'],
      note: 'Traditional tracing means tools that outline areas by color or brightness, such as Illustrator Image Trace, Inkscape Trace Bitmap and potrace.',
      rows: [
        ['How it works', 'Analyzes shapes, connectors and text, then redraws the figure', 'Outlines blocks of color or brightness'],
        ['Fidelity', 'Keeps the original layout, colors and text', 'Small text and thin lines often distort or disappear'],
        ['Text', 'Redrawn as SVG text you can edit', 'Turned into outlined shapes'],
        ['Lines and arrows', 'Separate paths you can select and move', 'Merged with other areas of the same color'],
        ['Best for', 'Flowcharts, schematics and model diagrams from papers', 'Icons, logos, black-and-white line art'],
      ],
    },
    guide: {
      sourceTitle: 'Which images work well as SVGs?',
      sources: [
        { kind: 'diagram', name: 'Flowcharts and diagrams from papers', advice: 'Sharp edges and solid fills redraw best. Zoom the PDF to about 200% before taking a screenshot: the higher the resolution, the more accurate the small text.' },
        { kind: 'chart', name: 'Charts with small labels or numbers', advice: 'Before downloading, zoom in and check numbers, labels, tick marks, and arrows against the original. If you have the underlying data, exporting SVG from your plotting software is more accurate.' },
        { kind: 'gradient', name: 'Photos, micrographs and smooth gradients', advice: 'Paths can’t reproduce photographic texture or smooth tones, and the SVG won’t be any sharper. Keep the original.' },
      ],
      useTitle: 'What to do with your SVG',
      uses: [
        { name: 'Adobe Illustrator', text: 'Open it directly to recolor, adjust strokes, and add arrows or labels. Save as EPS or PDF when needed.' },
        { name: 'Inkscape', text: 'Free and open source. Edit text, colors and paths, then export PDF, EPS or a high-resolution PNG.' },
        { name: 'Figma', text: 'Drop it onto the canvas to unify colors and lay it out in a poster or slide.' },
        { name: 'Journal submission', text: 'Journals usually ask for line art in a vector format. Export EPS, PDF or SVG as the author guidelines require, and zoom in on small labels before you submit.' },
      ],
      usesNote: 'When you reuse a figure from someone else’s paper, follow the publisher’s copyright and permission rules and credit the source.',
      formatTitle: 'Download an SVG, make a slide, or keep the original?',
      formats: [
        { goal: 'Recolor, submit or keep refining', advice: 'Download the SVG. If you need EPS or PDF, save a copy from your editor.' },
        { goal: 'Edit labels or move arrows on a slide', advice: 'Use Image to PPTX. The slide it creates has editable text and movable shapes in PowerPoint.' },
        { goal: 'Preserve photo texture or fine detail', advice: 'Use the original JPG or PNG to keep every detail. No conversion is needed.' },
      ],
      upload: 'Upload image', pptx: 'Open Image to PPTX',
    },
    faq: [
      { question: 'Can Nano Banana generate SVG files directly?', answer: 'No. Nano Banana outputs PNG and JPG bitmaps. WisPaper uses ' + m + ' as its base model to analyze the image and redraw it as an SVG that keeps the original layout, colors and text.' },
      { question: 'Can I use a screenshot from a journal paper?', answer: 'Yes, that’s the most common use. Zoom the PDF to about 200% before taking the screenshot so small text comes out more accurately. If you use the converted figure in your own paper or report, follow the publisher’s copyright rules and credit the source.' },
      { question: 'Can I edit the text in the SVG?', answer: 'Yes. Recognized text is redrawn as SVG text, so you can edit it in Illustrator, Inkscape or Figma. Very small or blurry labels may be misread, so zoom in and check before downloading.' },
      { question: 'Which files can I upload, and what are the size limits?', answer: 'JPG and PNG, up to 16 MB and 12 megapixels each. Paper screenshots and images from Nano Banana or any other tool are all fine.' },
      { question: 'Is my image uploaded to a server?', answer: 'Yes. Conversion runs on our servers: ' + m + ' analyzes and redraws the image as an SVG after upload, and the result is saved in your task history.' },
    ],
    trademark: 'Nano Banana is the name of an image model from Google, and related trademarks belong to Google LLC. WisPaper is an independent product and is not affiliated with or endorsed by Google.',
    related: { label: 'Related tools', pptx: 'Image to PPTX', figure: 'Data to figure', all: 'Browse all research tools' },
  },
} as const;
