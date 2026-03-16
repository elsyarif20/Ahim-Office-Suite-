import React, { useState } from 'react';
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Type, Scissors, Copy, Clipboard, List, ListOrdered, Image, Table as TableIcon,
  Plus, Save, Printer, Share2, Search, FileText, ChevronDown
} from 'lucide-react';

interface RibbonProps {
  activeApp: 'word' | 'excel' | 'ppt' | 'pdf';
}

export default function Ribbon({ activeApp }: RibbonProps) {
  const [activeTab, setActiveTab] = useState('Home');

  const tabs = {
    word: ['File', 'Home', 'Insert', 'Layout', 'References', 'Review', 'View'],
    excel: ['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View'],
    ppt: ['File', 'Home', 'Insert', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Review', 'View'],
    pdf: ['File', 'Edit', 'View', 'Annotate', 'Fill & Sign', 'Tools', 'Protect']
  };

  const currentTabs = tabs[activeApp];

  const appThemeColor = {
    word: '#2b579a',
    excel: '#217346',
    ppt: '#b7472a',
    pdf: '#b30b00'
  };

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm z-30">
      {/* Ribbon Tabs */}
      <div className="flex px-4 pt-1 gap-1">
        {currentTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-xs font-medium transition-all relative ${
              activeTab === tab 
                ? 'text-gray-900 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            style={activeTab === tab ? { '--tw-after-bg': appThemeColor[activeApp] } as any : {}}
          >
            {tab}
            {activeTab === tab && (
              <div 
                className="absolute bottom-0 left-0 right-0 h-0.5" 
                style={{ backgroundColor: appThemeColor[activeApp] }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Ribbon Content */}
      <div className="h-24 flex items-center px-4 py-2 gap-6 overflow-x-auto no-scrollbar">
        {/* Clipboard Group */}
        <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
          <div className="flex items-center gap-2">
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <Clipboard size={20} />
              <span className="text-[10px] mt-1">Paste</span>
            </button>
            <div className="flex flex-col gap-1">
              <button className="flex items-center gap-2 px-2 py-0.5 hover:bg-gray-100 rounded text-[10px]">
                <Scissors size={12} /> Cut
              </button>
              <button className="flex items-center gap-2 px-2 py-0.5 hover:bg-gray-100 rounded text-[10px]">
                <Copy size={12} /> Copy
              </button>
            </div>
          </div>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider">Clipboard</span>
        </div>

        {/* Font Group */}
        <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1 gap-2">
                <span className="text-xs">Calibri</span>
                <ChevronDown size={12} />
              </div>
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1 gap-2">
                <span className="text-xs">11</span>
                <ChevronDown size={12} />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-1.5 hover:bg-gray-100 rounded" title="Bold"><Bold size={14} /></button>
              <button className="p-1.5 hover:bg-gray-100 rounded" title="Italic"><Italic size={14} /></button>
              <button className="p-1.5 hover:bg-gray-100 rounded" title="Underline"><Underline size={14} /></button>
              <div className="w-px h-4 bg-gray-200 mx-1" />
              <button className="p-1.5 hover:bg-gray-100 rounded"><Type size={14} /></button>
            </div>
          </div>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider">Font</span>
        </div>

        {/* Paragraph Group */}
        <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <button className="p-1.5 hover:bg-gray-100 rounded"><List size={14} /></button>
              <button className="p-1.5 hover:bg-gray-100 rounded"><ListOrdered size={14} /></button>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-1.5 hover:bg-gray-100 rounded"><AlignLeft size={14} /></button>
              <button className="p-1.5 hover:bg-gray-100 rounded"><AlignCenter size={14} /></button>
              <button className="p-1.5 hover:bg-gray-100 rounded"><AlignRight size={14} /></button>
              <button className="p-1.5 hover:bg-gray-100 rounded"><AlignJustify size={14} /></button>
            </div>
          </div>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider">Paragraph</span>
        </div>

        {/* Insert Group */}
        <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
          <div className="flex items-center gap-4">
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <TableIcon size={20} />
              <span className="text-[10px] mt-1">Table</span>
            </button>
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <Image size={20} />
              <span className="text-[10px] mt-1">Pictures</span>
            </button>
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <Plus size={20} />
              <span className="text-[10px] mt-1">Add</span>
            </button>
          </div>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider">Insert</span>
        </div>

        {/* Actions Group */}
        <div className="flex flex-col items-center justify-between h-full">
          <div className="flex items-center gap-4">
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <Save size={20} />
              <span className="text-[10px] mt-1">Save</span>
            </button>
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <Printer size={20} />
              <span className="text-[10px] mt-1">Print</span>
            </button>
            <button className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
              <Share2 size={20} />
              <span className="text-[10px] mt-1">Share</span>
            </button>
          </div>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider">Actions</span>
        </div>
      </div>
    </div>
  );
}
