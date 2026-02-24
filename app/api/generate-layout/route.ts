import { NextRequest, NextResponse } from 'next/server';
import { generateLayouts } from '@/lib/layoutEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const imageData = body.image as string;
    const text = body.text as string;

    console.log('收到请求 - 图片数据长度:', imageData?.length || 0, '文字长度:', text?.length || 0);

    if (!imageData || !text) {
      return NextResponse.json(
        { error: '缺少图片或文字' },
        { status: 400 }
      );
    }

    // 验证base64格式
    if (!imageData.startsWith('data:image/')) {
      return NextResponse.json(
        { error: '图片格式无效，请确保上传的是有效的图片文件' },
        { status: 400 }
      );
    }

    console.log('开始生成排版...');
    // 生成多种排版效果
    const layouts = await generateLayouts(imageData, text);
    console.log('排版生成成功，共生成', layouts.length, '个布局');

    return NextResponse.json({ layouts });
  } catch (error: any) {
    console.error('生成排版失败 - 详细错误:', error);
    console.error('错误堆栈:', error?.stack);
    const errorMessage = error?.message || '生成排版失败，请检查服务器日志';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
