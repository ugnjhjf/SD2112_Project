import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI 自动排版平台',
  description: '上传图片和文字，自动生成精美的排版效果',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
