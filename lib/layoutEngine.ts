import { createCanvas, loadImage, Image, CanvasRenderingContext2D, Canvas } from 'canvas';

interface Layout {
  id: number;
  image: string;
  name: string;
  description: string;
}

// 将base64图片转换为Buffer
function base64ToBuffer(base64: string): Buffer {
  const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');
  return Buffer.from(base64Data, 'base64');
}

// 将canvas转换为base64字符串（Node.js环境）
function canvasToDataURL(canvas: Canvas): string {
  const buffer = canvas.toBuffer('image/png');
  const base64 = buffer.toString('base64');
  return `data:image/png;base64,${base64}`;
}

// 计算文字大小以适应区域
function calculateFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  minFontSize: number = 20,
  maxFontSize: number = 100
): number {
  let fontSize = maxFontSize;
  
  while (fontSize >= minFontSize) {
    ctx.font = `bold ${fontSize}px Arial`;
    const metrics = ctx.measureText(text);
    
    if (metrics.width <= maxWidth && fontSize * 1.3 <= maxHeight) {
      break;
    }
    
    fontSize -= 2;
  }
  
  return Math.max(fontSize, minFontSize);
}

// 将文字分行以适应宽度
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  if (!text || text.length === 0) {
    return [''];
  }

  const chars = text.split('');
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < chars.length; i++) {
    const testLine = currentLine + chars[i];
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = chars[i];
    } else {
      currentLine = testLine;
    }
  }
  
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  
  return lines.length > 0 ? lines : [text];
}

export async function generateLayouts(
  imageData: string,
  text: string
): Promise<Layout[]> {
  try {
    console.log('开始处理图片数据...');
    const imageBuffer = base64ToBuffer(imageData);
    console.log('图片Buffer大小:', imageBuffer.length);
    
    console.log('加载图片...');
    const image = await loadImage(imageBuffer);
    console.log('图片加载成功，尺寸:', image.width, 'x', image.height);
    
    const layouts: Layout[] = [];
    const width = 1200;
    const height = 800;

    console.log('开始生成布局1...');
    layouts.push(await createLayout1(image, text, width, height));
    
    console.log('开始生成布局2...');
    layouts.push(await createLayout2(image, text, width, height));
    
    console.log('开始生成布局3...');
    layouts.push(await createLayout3(image, text, width, height));
    
    console.log('开始生成布局4...');
    layouts.push(await createLayout4(image, text, width, height));
    
    console.log('开始生成布局5...');
    layouts.push(await createLayout5(image, text, width, height));

    console.log('所有布局生成完成');
    return layouts;
  } catch (error) {
    console.error('排版引擎错误详情:', error);
    if (error instanceof Error) {
      console.error('错误消息:', error.message);
      console.error('错误堆栈:', error.stack);
    }
    throw new Error(`排版生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}

// 布局1: 图片在上，文字在下
async function createLayout1(
  image: Image,
  text: string,
  width: number,
  height: number
): Promise<Layout> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // 背景
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // 绘制图片（上半部分）
  const imageHeight = height * 0.6;
  const imageWidth = width;
  ctx.drawImage(image, 0, 0, imageWidth, imageHeight);

  // 绘制文字（下半部分）
  const textAreaHeight = height * 0.4;
  const textAreaY = imageHeight;
  const padding = 40;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontSize = calculateFontSize(
    ctx,
    text,
    width - padding * 2,
    textAreaHeight - padding * 2
  );
  ctx.font = `bold ${fontSize}px Arial`;
  
  const lines = wrapText(ctx, text, width - padding * 2);
  const lineHeight = fontSize * 1.3;
  const totalTextHeight = lines.length * lineHeight;
  const startY = textAreaY + (textAreaHeight - totalTextHeight) / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineHeight);
  });

  const imageDataUrl = canvasToDataURL(canvas);
  return {
    id: 1,
    image: imageDataUrl,
    name: '图片在上布局',
    description: '图片占据上半部分，文字显示在下半部分',
  };
}

// 布局2: 图片在左，文字在右
async function createLayout2(
  image: Image,
  text: string,
  width: number,
  height: number
): Promise<Layout> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const imageWidth = width * 0.5;
  const imageHeight = height;
  ctx.drawImage(image, 0, 0, imageWidth, imageHeight);

  const textAreaWidth = width * 0.5;
  const textAreaX = imageWidth;
  const padding = 40;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const fontSize = calculateFontSize(
    ctx,
    text,
    textAreaWidth - padding * 2,
    height - padding * 2
  );
  ctx.font = `bold ${fontSize}px Arial`;
  
  const lines = wrapText(ctx, text, textAreaWidth - padding * 2);
  const lineHeight = fontSize * 1.3;
  const totalTextHeight = lines.length * lineHeight;
  const startY = (height - totalTextHeight) / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, textAreaX + padding, startY + index * lineHeight);
  });

  const imageDataUrl = canvasToDataURL(canvas);
  return {
    id: 2,
    image: imageDataUrl,
    name: '左右分栏布局',
    description: '图片在左侧，文字在右侧',
  };
}

// 布局3: 图片在右，文字在左
async function createLayout3(
  image: Image,
  text: string,
  width: number,
  height: number
): Promise<Layout> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const imageWidth = width * 0.5;
  const imageHeight = height;
  ctx.drawImage(image, imageWidth, 0, imageWidth, imageHeight);

  const textAreaWidth = width * 0.5;
  const padding = 40;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const fontSize = calculateFontSize(
    ctx,
    text,
    textAreaWidth - padding * 2,
    height - padding * 2
  );
  ctx.font = `bold ${fontSize}px Arial`;
  
  const lines = wrapText(ctx, text, textAreaWidth - padding * 2);
  const lineHeight = fontSize * 1.3;
  const totalTextHeight = lines.length * lineHeight;
  const startY = (height - totalTextHeight) / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, padding, startY + index * lineHeight);
  });

  const imageDataUrl = canvasToDataURL(canvas);
  return {
    id: 3,
    image: imageDataUrl,
    name: '右图左文布局',
    description: '图片在右侧，文字在左侧',
  };
}

// 布局4: 文字居中叠加在图片上
async function createLayout4(
  image: Image,
  text: string,
  width: number,
  height: number
): Promise<Layout> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.drawImage(image, 0, 0, width, height);

  // 添加半透明背景
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, width, height);

  const padding = 40;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontSize = calculateFontSize(
    ctx,
    text,
    width - padding * 2,
    height - padding * 2
  );
  ctx.font = `bold ${fontSize}px Arial`;
  
  const lines = wrapText(ctx, text, width - padding * 2);
  const lineHeight = fontSize * 1.3;
  const totalTextHeight = lines.length * lineHeight;
  const startY = (height - totalTextHeight) / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineHeight);
  });

  const imageDataUrl = canvasToDataURL(canvas);
  return {
    id: 4,
    image: imageDataUrl,
    name: '文字叠加布局',
    description: '文字居中叠加在图片上方，带半透明背景',
  };
}

// 布局5: 图片在底部，文字在上部
async function createLayout5(
  image: Image,
  text: string,
  width: number,
  height: number
): Promise<Layout> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(0, 0, width, height);

  const textAreaHeight = height * 0.4;
  const imageHeight = height * 0.6;
  const imageY = textAreaHeight;

  ctx.drawImage(image, 0, imageY, width, imageHeight);

  const padding = 40;
  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontSize = calculateFontSize(
    ctx,
    text,
    width - padding * 2,
    textAreaHeight - padding * 2
  );
  ctx.font = `bold ${fontSize}px Arial`;
  
  const lines = wrapText(ctx, text, width - padding * 2);
  const lineHeight = fontSize * 1.3;
  const totalTextHeight = lines.length * lineHeight;
  const startY = (textAreaHeight - totalTextHeight) / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineHeight);
  });

  const imageDataUrl = canvasToDataURL(canvas);
  return {
    id: 5,
    image: imageDataUrl,
    name: '文字在上布局',
    description: '文字在上半部分，图片在下半部分',
  };
}
