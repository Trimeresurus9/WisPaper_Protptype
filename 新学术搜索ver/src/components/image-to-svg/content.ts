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
    seoTitle: '用 ' + m + ' 将 PNG 和 JPG 转为 SVG｜WisPaper',
    title: '用 ' + m + ' 把图片转成 SVG 矢量图',
    subtitle: '上传论文截图或其他 JPG、PNG，' + m + ' 会解析图片并按原样重绘为 SVG。预览免费，满意后再用积分下载。',
    landingSubtitle: '把论文截图转成 SVG：下载前核对箭头和标注，下载后按需改色。',
    seoDescription: '将论文流程图或 ' + m + ' 生成的 PNG、JPG 转为 SVG。核对预览后付费下载，再用矢量编辑器调整配色和标注。',
    intake: {
      upload: '上传图片', dropping: '松开以上传',
      dropTitle: '拖拽图片到此处', spec: ['PNG 或 JPG', '单张最多 16 MB、1,200 万像素'],
      opening: '正在打开图片转 SVG…',
    },
    steps: {
      title: '如何把论文流程图转成 SVG',
      items: [
        { name: '截取论文中的流程图', text: '准备组会汇报时，想把论文流程图中的一条分支换成强调色。在 PDF 中放大图表，截取完整的流程图，保留图例和箭头。' },
        { name: '上传并转换', text: '把 PNG 或 JPG 截图拖入上传框。图片会随你进入转换工具，生成 SVG 预览，无需再次选图。' },
        { name: '预览核对并付费下载', text: '对照原图检查箭头方向、数字和标注。确认无误后，点击「下载 SVG」并确认支付。' },
        { name: '编辑和调整', text: '在 Illustrator、Inkscape 或 Figma 中打开下载的 SVG，调整分支配色、添加注释，突出组会汇报的重点。' },
      ],
    },
    answer: {
      title: 'Nano Banana 能直接生成 SVG 吗？',
      paragraphs: [
        'Nano Banana 输出的是位图。即使画面看起来像线稿，箭头和文字也是像素，不会因为把文件扩展名改成 .svg 就变成矢量对象。',
        '要继续编辑，可以把 ' + m + ' 生成的图片或论文截图交给 WisPaper 矢量重绘。下载前先核对预览：矢量路径可以换色，但截图里的字不一定会变成可逐字编辑的文本。',
      ],
    },
    versus: {
      title: '矢量重绘和扩散模型生成的位图有什么区别？',
      head: ['比较项', 'WisPaper 矢量重绘', '常见扩散模型生图'],
      note: '看 LoRA 样例中矩阵旁的箭头：SVG 原件用矢量形状表示它；在 PNG 截图里，同一支箭头只是一组像素。',
      rows: [
        ['输入与目标', '从已有流程图或示意图出发，转换成可编辑的 SVG', '根据提示词或参考图生成一幅新的位图'],
        ['输出与缩放', '路径按尺寸重新绘制；内嵌照片仍是位图', 'PNG 或 JPG 由像素组成，放大会显出像素边缘'],
        ['例：突出一条分支', '调整分支所在色层后预览；同色层的其他区域也会一起变色', '可以提示模型改变分支颜色，但新图里的箭头和标签位置也可能变化'],
        ['适合的任务', '复用已有论文配图，并在矢量编辑器中继续精修', '从想法出发探索新的插图、风格或构图'],
      ],
    },
    guide: {
      sourceTitle: '哪些图片适合转成 SVG？',
      sources: [
        { kind: 'diagram', name: '论文里的流程图、示意图', advice: '边界清楚、颜色均匀的图最容易重绘。从 PDF 截图前先把页面放大到 200% 左右，尽量保留清晰的小字。' },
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
      { question: 'Nano Banana 能直接生成 SVG 吗？', answer: '不能直接输出矢量路径。可以把 ' + m + ' 生成的 PNG 或 JPG 上传到 WisPaper，重绘为 SVG，再检查路径和配色。' },
      { question: '可以直接用期刊论文里的截图吗？', answer: '可以，这是最常见的用法。截图前把 PDF 放大到 200% 左右，小字会更准确。在自己的论文或报告里使用转换后的图时，请遵守原刊的版权要求并注明出处。' },
      { question: '可以在预览里直接修改文字吗？', answer: '预览中可以调整色层，不能直接逐字改写截图里的文字。下载后，可在矢量编辑器中修改文本对象；若某个标注已转成路径，就需要重新排字。' },
      { question: '支持哪些图片？上传有大小限制吗？', answer: '支持 JPG 和 PNG，每张最大 16 MB、不超过 1,200 万像素。论文截图、Nano Banana 或其他工具生成的图片都可以上传。' },
      { question: '可以先预览、改色，再决定是否下载吗？', answer: '可以。预览支持按色层改色，同一色层会一起变化，原图不变。仅预览或试色无需支付。' },
    ],
    trademark: 'Nano Banana 是 Google 的图像模型名称，相关商标归 Google LLC 所有。WisPaper 是独立产品，与 Google 无隶属关系，也未获其背书。',
    related: { label: '相关工具', pptx: '图片转 PPTX', figure: '数据转科研图', all: '浏览全部科研工具' },
  },
  en: {
    name: 'Image to SVG',
    seoTitle: 'Convert PNG and JPG to SVG with ' + m + ' | WisPaper',
    title: 'Turn images into SVG vectors with ' + m,
    subtitle: 'Upload a paper screenshot or any JPG or PNG, and ' + m + ' analyzes it and redraws it faithfully as an SVG. Previewing is free; spend credits only when you download.',
    landingSubtitle: 'Convert a figure from a paper to SVG. Check its arrows and labels before downloading, then edit the colors in a vector editor.',
    seoDescription: 'Convert a paper figure or a PNG or JPG from ' + m + ' to SVG. Check the preview before paying to download. Then adjust colors and labels in a vector editor.',
    intake: {
      upload: 'Upload image', dropping: 'Drop to upload',
      dropTitle: 'Drop your image here', spec: ['One PNG or JPG', 'Up to 16 MB and 12 megapixels'],
      opening: 'Opening Image to SVG…',
    },
    steps: {
      title: 'How to convert a flowchart from a paper to SVG',
      items: [
        { name: 'Capture the flowchart', text: 'Suppose you want to highlight one branch of a published flowchart for a lab meeting. Zoom in on the PDF and capture the whole figure, including its legend and arrows.' },
        { name: 'Upload and convert', text: 'Drop the PNG or JPG screenshot into the upload area. It opens in the converter and becomes an SVG preview; there’s no need to choose the file again.' },
        { name: 'Review, pay and download', text: 'Check arrow directions, numbers and labels against the original. When everything looks right, click Download SVG and confirm payment.' },
        { name: 'Edit the downloaded SVG', text: 'Open the downloaded SVG in Illustrator, Inkscape or Figma. Recolor the branch and add annotations to highlight the key point for your lab meeting.' },
      ],
    },
    answer: {
      title: 'Can Nano Banana generate SVG files directly?',
      paragraphs: [
        'Nano Banana produces bitmaps. Even when the image looks like line art, its arrows and lettering are pixels. Renaming the file with an .svg extension does not turn them into vector objects.',
        'For a vector version, upload an image made with ' + m + ' or a screenshot from a paper to WisPaper. Check the preview before downloading: vector paths can be recolored, but lettering in a screenshot does not necessarily become editable text.',
      ],
    },
    versus: {
      title: 'Vector redrawing vs. diffusion-generated bitmaps',
      head: ['Feature', 'WisPaper vector redrawing', 'Typical diffusion image generation'],
      note: 'Look at the arrows beside the matrices in the LoRA example: they are vector shapes in the SVG file. In a PNG screenshot, the same arrows are pixels.',
      rows: [
        ['Starting point', 'Convert an existing diagram or flowchart into an editable SVG', 'Create a new bitmap from a prompt or reference image'],
        ['Output and scaling', 'Paths scale with the figure; embedded photos remain bitmaps', 'PNG or JPG pixels become visible as you zoom in'],
        ['Highlight one branch', 'Recolor its layer and check the preview. Other regions on that layer change too', 'Prompt for a new color. The new image may also shift arrows or labels'],
        ['Best fit', 'Reuse a figure from a paper and refine it in a vector editor', 'Explore a new illustration, visual style or composition'],
      ],
    },
    guide: {
      sourceTitle: 'Which images work well as SVGs?',
      sources: [
        { kind: 'diagram', name: 'Flowcharts and diagrams from papers', advice: 'Sharp edges and solid fills redraw best. Zoom the PDF to about 200% before taking a screenshot: make sure the smallest labels are legible.' },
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
      { question: 'Can Nano Banana generate SVG files directly?', answer: 'It does not output vector paths directly. Upload a PNG or JPG made with ' + m + ' to WisPaper to redraw it as an SVG, then check its paths and colors.' },
      { question: 'Can I use a screenshot from a journal paper?', answer: 'Yes, that’s the most common use. Zoom the PDF to about 200% before taking the screenshot so small text comes out more accurately. If you use the converted figure in your own paper or report, follow the publisher’s copyright rules and credit the source.' },
      { question: 'Can I edit the lettering in the preview?', answer: 'You can recolor layers, but you cannot type over individual letters in the preview. After download, you can edit text objects in a vector editor. If a label has become a path, you’ll need to retype it.' },
      { question: 'Which files can I upload, and what are the size limits?', answer: 'JPG and PNG, up to 16 MB and 12 megapixels each. Paper screenshots and images from Nano Banana or any other tool are all fine.' },
      { question: 'Can I preview and recolor the figure before paying?', answer: 'Yes. You can try colors in the preview without paying. Regions on the same layer change together, and the original stays unchanged.' },
    ],
    trademark: 'Nano Banana is the name of an image model from Google, and related trademarks belong to Google LLC. WisPaper is an independent product and is not affiliated with or endorsed by Google.',
    related: { label: 'Related tools', pptx: 'Image to PPTX', figure: 'Data to figure', all: 'Browse all research tools' },
  },
} as const;
