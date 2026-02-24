'use client';

import { useState } from 'react';
import ImageUpload from '@/components/ImageUpload';
import MultiTextInput from '@/components/MultiTextInput';
import LayoutPreview from '@/components/LayoutPreview';
import { generateLayouts } from '@/lib/clientLayoutEngine';

interface TextItem {
  id: string;
  text: string;
}

export default function Home() {
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [texts, setTexts] = useState<TextItem[]>([
    { id: '1', text: '' }
  ]);
  const [layouts, setLayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    const validTexts = texts.filter(item => item.text.trim());
    
    if (uploadedImages.length === 0 || validTexts.length === 0) {
      alert('请至少上传一张图片并输入至少一段文字');
      return;
    }

    setLoading(true);
    try {
      // 直接在客户端生成排版，无需调用API
      const textArray = validTexts.map(item => item.text.trim());
      const generatedLayouts = await generateLayouts(uploadedImages, textArray);
      setLayouts(generatedLayouts);
    } catch (error) {
      console.error('生成排版失败:', error);
      alert(error instanceof Error ? error.message : '生成排版失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          AI 自动排版平台
        </h1>

        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <ImageUpload
                onImagesChange={setUploadedImages}
                uploadedImages={uploadedImages}
              />
              <MultiTextInput
                texts={texts}
                onTextsChange={setTexts}
              />
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={handleGenerate}
                disabled={loading || uploadedImages.length === 0 || texts.every(item => !item.text.trim())}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg transition duration-200 shadow-md hover:shadow-lg disabled:cursor-not-allowed"
              >
                {loading ? '生成中...' : '生成排版效果'}
              </button>
            </div>
          </div>

          {layouts.length > 0 && (
            <LayoutPreview layouts={layouts} />
          )}
        </div>
      </div>
    </div>
  );
}
