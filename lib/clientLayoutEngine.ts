interface Layout {
  id: number;
  image: string;
  name: string;
  description: string;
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
    ctx.font = `bold ${fontSize}px Arial, "Microsoft YaHei", "微软雅黑", sans-serif`;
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

// 加载所有图片
function loadImages(imageDataArray: string[]): Promise<HTMLImageElement[]> {
  return Promise.all(
    imageDataArray.map((imageData) => {
      return new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('图片加载失败'));
        image.src = imageData;
      });
    })
  );
}

export async function generateLayouts(
  images: string[],
  texts: string[]
): Promise<Layout[]> {
  if (images.length === 0 || texts.length === 0) {
    throw new Error('至少需要一张图片和一段文字');
  }

  try {
    const loadedImages = await loadImages(images);
    const layouts: Layout[] = [];
    const width = 1200;
    const height = 800;

    // 布局1: 图片网格在上，文字在下
    layouts.push(createLayout1(loadedImages, texts, width, height));
    
    // 布局2: 图片在左，文字在右（多段）
    layouts.push(createLayout2(loadedImages, texts, width, height));
    
    // 布局3: 图片和文字交替排列
    layouts.push(createLayout3(loadedImages, texts, width, height));
    
    // 布局4: 图片网格和文字混合布局
    layouts.push(createLayout4(loadedImages, texts, width, height));
    
    // 布局5: 文字在上，图片网格在下
    layouts.push(createLayout5(loadedImages, texts, width, height));

    return layouts;
  } catch (error) {
    throw new Error(`排版生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}

// 布局1: 图片网格在上，文字在下
function createLayout1(
  images: HTMLImageElement[],
  texts: string[],
  width: number,
  height: number
): Layout {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // 图片区域（上半部分60%）
  const imageAreaHeight = height * 0.6;
  const imageAreaY = 0;
  const padding = 20;
  
  // 计算图片网格布局
  const cols = Math.ceil(Math.sqrt(images.length));
  const rows = Math.ceil(images.length / cols);
  const cellWidth = (width - padding * (cols + 1)) / cols;
  const cellHeight = (imageAreaHeight - padding * (rows + 1)) / rows;

  images.forEach((image, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const x = padding + col * (cellWidth + padding);
    const y = imageAreaY + padding + row * (cellHeight + padding);
    
    // 保持图片比例
    const imgAspect = image.width / image.height;
    const cellAspect = cellWidth / cellHeight;
    let drawWidth = cellWidth;
    let drawHeight = cellHeight;
    let drawX = x;
    let drawY = y;
    
    if (imgAspect > cellAspect) {
      drawHeight = cellWidth / imgAspect;
      drawY = y + (cellHeight - drawHeight) / 2;
    } else {
      drawWidth = cellHeight * imgAspect;
      drawX = x + (cellWidth - drawWidth) / 2;
    }
    
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  });

  // 文字区域（下半部分40%）
  const textAreaHeight = height * 0.4;
  const textAreaY = imageAreaHeight;
  const textPadding = 40;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // 合并所有文字
  const allText = texts.join('\n\n');
  const fontSize = calculateFontSize(
    ctx,
    allText,
    width - textPadding * 2,
    textAreaHeight - textPadding * 2,
    14,
    60
  );
  ctx.font = `bold ${fontSize}px Arial, "Microsoft YaHei", "微软雅黑", sans-serif`;
  
  const lines = wrapText(ctx, allText, width - textPadding * 2);
  const lineHeight = fontSize * 1.4;
  const startY = textAreaY + textPadding;

  lines.forEach((line, index) => {
    if (line.trim()) {
      ctx.fillText(line, width / 2, startY + index * lineHeight);
    }
  });

  return {
    id: 1,
    image: canvas.toDataURL('image/png'),
    name: '图片网格在上布局',
    description: '图片以网格形式排列在上方，文字显示在下方',
  };
}

// 布局2: 图片在左，文字在右（多段）
function createLayout2(
  images: HTMLImageElement[],
  texts: string[],
  width: number,
  height: number
): Layout {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // 图片区域（左侧50%）
  const imageAreaWidth = width * 0.5;
  const imageAreaHeight = height;
  const padding = 20;
  
  // 垂直排列图片
  const imageHeight = (imageAreaHeight - padding * (images.length + 1)) / images.length;
  
  images.forEach((image, index) => {
    const y = padding + index * (imageHeight + padding);
    const imgAspect = image.width / image.height;
    let drawWidth = imageAreaWidth - padding * 2;
    let drawHeight = imageHeight;
    let drawX = padding;
    let drawY = y;
    
    if (imgAspect > (drawWidth / drawHeight)) {
      drawHeight = drawWidth / imgAspect;
      drawY = y + (imageHeight - drawHeight) / 2;
    } else {
      drawWidth = drawHeight * imgAspect;
      drawX = padding + (imageAreaWidth - padding * 2 - drawWidth) / 2;
    }
    
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  });

  // 文字区域（右侧50%）
  const textAreaWidth = width * 0.5;
  const textAreaX = imageAreaWidth;
  const textPadding = 40;
  const textSpacing = 30;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  let currentY = textPadding;
  texts.forEach((text, textIndex) => {
    const fontSize = calculateFontSize(
      ctx,
      text,
      textAreaWidth - textPadding * 2,
      (height - textPadding * 2) / texts.length - textSpacing,
      14,
      50
    );
    ctx.font = `bold ${fontSize}px Arial, "Microsoft YaHei", "微软雅黑", sans-serif`;
    
    const lines = wrapText(ctx, text, textAreaWidth - textPadding * 2);
    const lineHeight = fontSize * 1.4;
    
    lines.forEach((line, lineIndex) => {
      if (line.trim()) {
        ctx.fillText(line, textAreaX + textPadding, currentY + lineIndex * lineHeight);
      }
    });
    
    currentY += lines.length * lineHeight + textSpacing;
  });

  return {
    id: 2,
    image: canvas.toDataURL('image/png'),
    name: '左右分栏布局',
    description: '图片在左侧垂直排列，多段文字在右侧',
  };
}

// 布局3: 图片和文字交替排列
function createLayout3(
  images: HTMLImageElement[],
  texts: string[],
  width: number,
  height: number
): Layout {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const totalItems = images.length + texts.length;
  const itemHeight = height / totalItems;
  const padding = 20;

  let currentY = 0;
  let imageIndex = 0;
  let textIndex = 0;

  // 交替排列图片和文字
  for (let i = 0; i < totalItems; i++) {
    if (i % 2 === 0 && imageIndex < images.length) {
      // 放置图片
      const image = images[imageIndex];
      const imgAspect = image.width / image.height;
      const drawHeight = itemHeight - padding * 2;
      const drawWidth = Math.min(width - padding * 2, drawHeight * imgAspect);
      const drawX = (width - drawWidth) / 2;
      const drawY = currentY + padding;
      
      ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
      imageIndex++;
    } else if (textIndex < texts.length) {
      // 放置文字
      const text = texts[textIndex];
      ctx.fillStyle = '#1f2937';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const fontSize = calculateFontSize(
        ctx,
        text,
        width - padding * 2,
        itemHeight - padding * 2,
        14,
        40
      );
      ctx.font = `bold ${fontSize}px Arial, "Microsoft YaHei", "微软雅黑", sans-serif`;
      
      const lines = wrapText(ctx, text, width - padding * 2);
      const lineHeight = fontSize * 1.4;
      const totalTextHeight = lines.length * lineHeight;
      const textStartY = currentY + (itemHeight - totalTextHeight) / 2 + lineHeight / 2;
      
      lines.forEach((line, lineIndex) => {
        if (line.trim()) {
          ctx.fillText(line, width / 2, textStartY + lineIndex * lineHeight);
        }
      });
      
      textIndex++;
    }
    
    currentY += itemHeight;
  }

  return {
    id: 3,
    image: canvas.toDataURL('image/png'),
    name: '交替排列布局',
    description: '图片和文字交替排列',
  };
}

// 布局4: 图片网格和文字混合布局
function createLayout4(
  images: HTMLImageElement[],
  texts: string[],
  width: number,
  height: number
): Layout {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(0, 0, width, height);

  const padding = 20;
  const cols = Math.min(3, images.length);
  const rows = Math.ceil(images.length / cols);
  const imageAreaHeight = height * 0.7;
  const cellWidth = (width - padding * (cols + 1)) / cols;
  const cellHeight = (imageAreaHeight - padding * (rows + 1)) / rows;

  // 绘制图片网格
  images.forEach((image, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const x = padding + col * (cellWidth + padding);
    const y = padding + row * (cellHeight + padding);
    
    const imgAspect = image.width / image.height;
    const cellAspect = cellWidth / cellHeight;
    let drawWidth = cellWidth;
    let drawHeight = cellHeight;
    let drawX = x;
    let drawY = y;
    
    if (imgAspect > cellAspect) {
      drawHeight = cellWidth / imgAspect;
      drawY = y + (cellHeight - drawHeight) / 2;
    } else {
      drawWidth = cellHeight * imgAspect;
      drawX = x + (cellWidth - drawWidth) / 2;
    }
    
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  });

  // 文字区域（下方30%）
  const textAreaHeight = height * 0.3;
  const textAreaY = imageAreaHeight;
  const textPadding = 30;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // 合并所有文字
  const allText = texts.join(' | ');
  const fontSize = calculateFontSize(
    ctx,
    allText,
    width - textPadding * 2,
    textAreaHeight - textPadding * 2,
    12,
    40
  );
  ctx.font = `bold ${fontSize}px Arial, "Microsoft YaHei", "微软雅黑", sans-serif`;
  
  const lines = wrapText(ctx, allText, width - textPadding * 2);
  const lineHeight = fontSize * 1.3;
  const startY = textAreaY + textPadding;

  lines.forEach((line, index) => {
    if (line.trim()) {
      ctx.fillText(line, width / 2, startY + index * lineHeight);
    }
  });

  return {
    id: 4,
    image: canvas.toDataURL('image/png'),
    name: '混合网格布局',
    description: '图片以网格形式排列，文字在下方',
  };
}

// 布局5: 文字在上，图片网格在下
function createLayout5(
  images: HTMLImageElement[],
  texts: string[],
  width: number,
  height: number
): Layout {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // 文字区域（上方40%）
  const textAreaHeight = height * 0.4;
  const textPadding = 40;

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // 合并所有文字
  const allText = texts.join('\n\n');
  const fontSize = calculateFontSize(
    ctx,
    allText,
    width - textPadding * 2,
    textAreaHeight - textPadding * 2,
    14,
    50
  );
  ctx.font = `bold ${fontSize}px Arial, "Microsoft YaHei", "微软雅黑", sans-serif`;
  
  const lines = wrapText(ctx, allText, width - textPadding * 2);
  const lineHeight = fontSize * 1.4;
  const startY = textPadding;

  lines.forEach((line, index) => {
    if (line.trim()) {
      ctx.fillText(line, width / 2, startY + index * lineHeight);
    }
  });

  // 图片区域（下方60%）
  const imageAreaHeight = height * 0.6;
  const imageAreaY = textAreaHeight;
  const padding = 20;
  
  const cols = Math.min(3, images.length);
  const rows = Math.ceil(images.length / cols);
  const cellWidth = (width - padding * (cols + 1)) / cols;
  const cellHeight = (imageAreaHeight - padding * (rows + 1)) / rows;

  images.forEach((image, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const x = padding + col * (cellWidth + padding);
    const y = imageAreaY + padding + row * (cellHeight + padding);
    
    const imgAspect = image.width / image.height;
    const cellAspect = cellWidth / cellHeight;
    let drawWidth = cellWidth;
    let drawHeight = cellHeight;
    let drawX = x;
    let drawY = y;
    
    if (imgAspect > cellAspect) {
      drawHeight = cellWidth / imgAspect;
      drawY = y + (cellHeight - drawHeight) / 2;
    } else {
      drawWidth = cellHeight * imgAspect;
      drawX = x + (cellWidth - drawWidth) / 2;
    }
    
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  });

  return {
    id: 5,
    image: canvas.toDataURL('image/png'),
    name: '文字在上布局',
    description: '文字在上方，图片以网格形式排列在下方',
  };
}