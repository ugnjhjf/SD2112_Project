'use client';

interface TextInputProps {
  text: string;
  onTextChange: (text: string) => void;
}

export default function TextInput({ text, onTextChange }: TextInputProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-700">输入文字</h2>
      <textarea
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="请输入要排版的文字内容..."
        className="w-full h-64 p-4 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none resize-none text-gray-700 placeholder-gray-400"
      />
      <div className="text-sm text-gray-500">
        已输入 {text.length} 个字符
      </div>
    </div>
  );
}
