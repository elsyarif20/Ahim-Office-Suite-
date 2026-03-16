import React, { useState } from 'react';
import { Upload, ZoomIn, ZoomOut, FileText, ChevronLeft, ChevronRight, Layout } from 'lucide-react';

export default function PdfViewer() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [showThumbnails, setShowThumbnails] = useState(true);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const url = URL.createObjectURL(file);
      setPdfUrl(url);
    }
  };

  return (
    <div className="flex h-full bg-[#f3f2f1]">
      {/* PDF Sidebar */}
      {pdfUrl && showThumbnails && (
        <div className="w-48 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-3 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Thumbnails
          </div>
          <div className="flex-1 p-4 space-y-4 overflow-y-auto no-scrollbar">
            <div className="aspect-[3/4] bg-gray-100 rounded border-2 border-blue-500 shadow-sm"></div>
            <div className="aspect-[3/4] bg-gray-50 rounded border border-gray-200"></div>
            <div className="aspect-[3/4] bg-gray-50 rounded border border-gray-200"></div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* PDF Toolbar */}
        <div className="h-10 bg-white border-b border-gray-200 flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowThumbnails(!showThumbnails)}
              className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${showThumbnails ? 'text-blue-600 bg-blue-50' : 'text-gray-500'}`}
            >
              <Layout size={16} />
            </button>
            <div className="w-px h-4 bg-gray-200 mx-1" />
            <label className="flex items-center gap-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded cursor-pointer transition-colors text-xs font-medium">
              <Upload size={14} /> Open
              <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
            </label>
          </div>

          {pdfUrl && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <button className="p-1 hover:bg-gray-100 rounded text-gray-500"><ChevronLeft size={16} /></button>
                <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded text-xs">
                  <span className="font-semibold">1</span>
                  <span className="text-gray-400">/ 12</span>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-500"><ChevronRight size={16} /></button>
              </div>
              <div className="w-px h-4 bg-gray-200" />
              <div className="flex items-center gap-1">
                <button onClick={() => setZoom(z => Math.max(10, z - 10))} className="p-1 hover:bg-gray-100 rounded text-gray-500"><ZoomOut size={16} /></button>
                <div className="w-16 text-center text-xs font-medium text-gray-600">{zoom}%</div>
                <button onClick={() => setZoom(z => z + 10)} className="p-1 hover:bg-gray-100 rounded text-gray-500"><ZoomIn size={16} /></button>
              </div>
            </div>
          )}

          <div className="w-24" /> {/* Spacer */}
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-auto p-8 flex justify-center no-scrollbar">
          {pdfUrl ? (
            <div 
              style={{ 
                width: `${zoom}%`, 
                maxWidth: '1200px',
                transition: 'width 0.2s ease-out' 
              }}
              className="flex justify-center"
            >
              <object data={pdfUrl} type="application/pdf" className="w-full h-full shadow-[0_0_20px_rgba(0,0,0,0.1)] rounded bg-white min-h-[1000px]" />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-400 h-full">
              <FileText size={64} className="mb-4 opacity-10" />
              <h2 className="text-xl font-medium text-gray-400">Select a PDF to view</h2>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
