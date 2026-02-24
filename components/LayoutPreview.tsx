'use client';

interface Layout {
  id: number;
  image: string;
  name: string;
  description: string;
}

interface LayoutPreviewProps {
  layouts: Layout[];
}

export default function LayoutPreview({ layouts }: LayoutPreviewProps) {
  const handleDownload = (imageUrl: string, name: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        排版效果预览
      </h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {layouts.map((layout) => (
          <div
            key={layout.id}
            className="border-2 border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-shadow"
          >
            <div className="aspect-video bg-gray-100 relative">
              <img
                src={layout.image}
                alt={layout.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-800 mb-1">
                {layout.name}
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                {layout.description}
              </p>
              <button
                onClick={() => handleDownload(layout.image, layout.name)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded transition duration-200"
              >
                下载图片
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
