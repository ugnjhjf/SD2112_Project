'use client';

interface TextItem {
  id: string;
  text: string;
}

interface MultiTextInputProps {
  texts: TextItem[];
  onTextsChange: (texts: TextItem[]) => void;
}

export default function MultiTextInput({ texts, onTextsChange }: MultiTextInputProps) {
  const addTextInput = () => {
    const newText: TextItem = {
      id: Date.now().toString(),
      text: '',
    };
    onTextsChange([...texts, newText]);
  };

  const removeTextInput = (id: string) => {
    onTextsChange(texts.filter(item => item.id !== id));
  };

  const updateText = (id: string, newText: string) => {
    onTextsChange(
      texts.map(item => item.id === id ? { ...item, text: newText } : item)
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-700">输入文字</h2>
        <button
          onClick={addTextInput}
          className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          添加文字
        </button>
      </div>

      {texts.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
          <p className="text-gray-500 mb-4">还没有添加文字</p>
          <button
            onClick={addTextInput}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition duration-200"
          >
            添加第一段文字
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {texts.map((item, index) => (
            <div key={item.id} className="relative">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  文字段落 {index + 1}
                </label>
                {texts.length > 1 && (
                  <button
                    onClick={() => removeTextInput(item.id)}
                    className="text-red-500 hover:text-red-700 text-sm transition duration-200"
                    title="删除此段落"
                  >
                    删除
                  </button>
                )}
              </div>
              <textarea
                value={item.text}
                onChange={(e) => updateText(item.id, e.target.value)}
                placeholder={`请输入第 ${index + 1} 段文字内容...`}
                className="w-full h-32 p-4 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none resize-none text-gray-700 placeholder-gray-400"
              />
              <div className="text-xs text-gray-500 mt-1">
                已输入 {item.text.length} 个字符
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-sm text-gray-500 pt-2 border-t">
        共 {texts.length} 段文字，总字符数：{texts.reduce((sum, item) => sum + item.text.length, 0)}
      </div>
    </div>
  );
}
