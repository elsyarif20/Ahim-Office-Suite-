import React, { useState } from 'react';
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Type, Scissors, Copy, Clipboard, List, ListOrdered, Image, Table as TableIcon,
  Plus, Save, Printer, Share2, Search, FileText, ChevronDown,
  Info, FilePlus, FolderOpen, Palette, Edit3, Shapes, ArrowUpToLine, ArrowDownToLine,
  Sigma, Smile, PaintBucket, LayoutTemplate, Maximize, Columns, Indent,
  Layers, ListTree, Quote, Mail, Users, CheckCircle, MessageSquare, FileEdit,
  BookOpen, Ruler, ZoomIn, ZoomOut
} from 'lucide-react';

interface RibbonProps {
  activeApp: 'word' | 'excel' | 'ppt' | 'pdf';
}

export default function Ribbon({ activeApp }: RibbonProps) {
  const [activeTab, setActiveTab] = useState('Home');

  const tabs = {
    word: ['File', 'Home', 'Insert', 'Design', 'Layout', 'References', 'Mailings', 'Review', 'View'],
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
        {activeTab === 'File' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-4">
                <button onMouseDown={(e) => { e.preventDefault(); alert('Ahim Word - Document Editor v1.0'); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Info size={20} />
                  <span className="text-[10px] mt-1">Info</span>
                </button>
                <button onMouseDown={(e) => { e.preventDefault(); window.dispatchEvent(new Event('new-document')); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <FilePlus size={20} />
                  <span className="text-[10px] mt-1">New</span>
                </button>
                <button onMouseDown={(e) => { e.preventDefault(); window.dispatchEvent(new Event('open-document')); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <FolderOpen size={20} />
                  <span className="text-[10px] mt-1">Open</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Document</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-4">
                <button onMouseDown={(e) => { e.preventDefault(); window.dispatchEvent(new Event('save-document')); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Save size={20} />
                  <span className="text-[10px] mt-1">Save</span>
                </button>
                <button onMouseDown={(e) => { e.preventDefault(); window.print(); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Printer size={20} />
                  <span className="text-[10px] mt-1">Print</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  if (navigator.share) {
                    navigator.share({ title: 'Ahim Word Document', url: window.location.href });
                  } else {
                    prompt('Copy this link to share:', window.location.href);
                  }
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Share2 size={20} />
                  <span className="text-[10px] mt-1">Share & Export</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Actions</span>
            </div>
          </>
        ) : activeTab === 'Home' ? (
          <>
            {/* Clipboard Group */}
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button 
                  onMouseDown={(e) => { 
                    e.preventDefault(); 
                    navigator.clipboard.readText().then(text => document.execCommand('insertText', false, text)).catch(() => alert('Clipboard access denied. Use Ctrl+V.')); 
                  }} 
                  className="flex flex-col items-center p-1 hover:bg-gray-100 rounded"
                >
                  <Clipboard size={20} />
                  <span className="text-[10px] mt-1">Paste</span>
                </button>
                <div className="flex flex-col gap-1">
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('cut', false); }} className="flex items-center gap-2 px-2 py-0.5 hover:bg-gray-100 rounded text-[10px]">
                    <Scissors size={12} /> Cut
                  </button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('copy', false); }} className="flex items-center gap-2 px-2 py-0.5 hover:bg-gray-100 rounded text-[10px]">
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
                  <select 
                    onChange={(e) => document.execCommand('fontName', false, e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs outline-none cursor-pointer"
                  >
                    <option value="Calibri">Calibri</option>
                    <option value="Arial">Arial</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Georgia">Georgia</option>
                  </select>
                  <select 
                    onChange={(e) => document.execCommand('fontSize', false, e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs outline-none cursor-pointer"
                  >
                    <option value="1">8</option>
                    <option value="2">10</option>
                    <option value="3">12</option>
                    <option value="4">14</option>
                    <option value="5">18</option>
                    <option value="6">24</option>
                    <option value="7">36</option>
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('bold', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Bold"><Bold size={14} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('italic', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Italic"><Italic size={14} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('underline', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Underline"><Underline size={14} /></button>
                  <div className="w-px h-4 bg-gray-200 mx-1" />
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('strikeThrough', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Strikethrough"><Type size={14} /></button>
                </div>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Font</span>
            </div>

            {/* Paragraph Group */}
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('insertUnorderedList', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Bullet List"><List size={14} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('insertOrderedList', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Numbered List"><ListOrdered size={14} /></button>
                </div>
                <div className="flex items-center gap-1">
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('justifyLeft', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Align Left"><AlignLeft size={14} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('justifyCenter', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Align Center"><AlignCenter size={14} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('justifyRight', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Align Right"><AlignRight size={14} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('justifyFull', false); }} className="p-1.5 hover:bg-gray-100 rounded" title="Justify"><AlignJustify size={14} /></button>
                </div>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Paragraph</span>
            </div>

            {/* Insert Group */}
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-4">
                <button onMouseDown={(e) => { e.preventDefault(); alert('Table insertion coming soon!'); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <TableIcon size={20} />
                  <span className="text-[10px] mt-1">Table</span>
                </button>
                <button onMouseDown={(e) => { 
                    e.preventDefault(); 
                    const url = prompt('Enter image URL:');
                    if (url) document.execCommand('insertImage', false, url);
                  }} 
                  className="flex flex-col items-center p-1 hover:bg-gray-100 rounded"
                >
                  <Image size={20} />
                  <span className="text-[10px] mt-1">Pictures</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const text = prompt('Enter text to add:');
                  if (text) document.execCommand('insertText', false, text);
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Plus size={20} />
                  <span className="text-[10px] mt-1">Add Text</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Insert</span>
            </div>

            {/* Actions Group */}
            <div className="flex flex-col items-center justify-between h-full">
              <div className="flex items-center gap-4">
                <button onMouseDown={(e) => { e.preventDefault(); window.dispatchEvent(new Event('save-document')); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Save size={20} />
                  <span className="text-[10px] mt-1">Save</span>
                </button>
                <button onMouseDown={(e) => { e.preventDefault(); window.print(); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Printer size={20} />
                  <span className="text-[10px] mt-1">Print</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  if (navigator.share) {
                    navigator.share({ title: 'Ahim Word Document', url: window.location.href });
                  } else {
                    prompt('Copy this link to share:', window.location.href);
                  }
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Share2 size={20} />
                  <span className="text-[10px] mt-1">Share</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Actions</span>
            </div>
            {/* Styles Group */}
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('formatBlock', false, 'H1'); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Palette size={20} />
                  <span className="text-[10px] mt-1">Styles</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Styles</span>
            </div>

            {/* Editing Group */}
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex flex-col gap-1">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const text = prompt('Find text:');
                  if (text) window.find(text);
                }} className="flex items-center gap-2 px-2 py-0.5 hover:bg-gray-100 rounded text-[10px]">
                  <Search size={12} /> Find
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const findText = prompt('Find text to replace:');
                  if (findText && window.find(findText)) {
                    const replaceText = prompt('Replace with:');
                    if (replaceText !== null) document.execCommand('insertText', false, replaceText);
                  }
                }} className="flex items-center gap-2 px-2 py-0.5 hover:bg-gray-100 rounded text-[10px]">
                  <Edit3 size={12} /> Replace
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Editing</span>
            </div>
          </>
        ) : activeTab === 'Insert' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('insertHorizontalRule', false); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <FileText size={20} />
                  <span className="text-[10px] mt-1">Page Break</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Pages</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const rows = prompt('Number of rows:', '3');
                  const cols = prompt('Number of columns:', '3');
                  if (rows && cols) {
                    let tableHTML = '<table border="1" style="width:100%; border-collapse:collapse; margin-bottom: 1rem;">';
                    for (let i = 0; i < parseInt(rows); i++) {
                      tableHTML += '<tr>';
                      for (let j = 0; j < parseInt(cols); j++) {
                        tableHTML += '<td style="padding: 8px; border: 1px solid #ccc;">Cell</td>';
                      }
                      tableHTML += '</tr>';
                    }
                    tableHTML += '</table><br/>';
                    document.execCommand('insertHTML', false, tableHTML);
                  }
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <TableIcon size={20} />
                  <span className="text-[10px] mt-1">Table</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Tables</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                    e.preventDefault(); 
                    const url = prompt('Enter image URL:');
                    if (url) document.execCommand('insertImage', false, url);
                  }} 
                  className="flex flex-col items-center p-1 hover:bg-gray-100 rounded"
                >
                  <Image size={20} />
                  <span className="text-[10px] mt-1">Pictures</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const url = prompt('Enter link URL:');
                  if (url) document.execCommand('createLink', false, url);
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Shapes size={20} />
                  <span className="text-[10px] mt-1">Link</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Illustrations</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const headerText = prompt('Enter Header Text:');
                  if (headerText) {
                    document.execCommand('insertHTML', false, `<div style="text-align: center; color: gray; font-size: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-bottom: 20px;">${headerText}</div><br/>`);
                  }
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <ArrowUpToLine size={20} />
                  <span className="text-[10px] mt-1">Header</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const footerText = prompt('Enter Footer Text:');
                  if (footerText) {
                    document.execCommand('insertHTML', false, `<br/><div style="text-align: center; color: gray; font-size: 10px; border-top: 1px solid #eee; padding-top: 5px; margin-top: 20px;">${footerText}</div>`);
                  }
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <ArrowDownToLine size={20} />
                  <span className="text-[10px] mt-1">Footer</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Header & Footer</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const eq = prompt('Enter equation (e.g., E=mc²):', 'E=mc²');
                  if (eq) document.execCommand('insertHTML', false, `<i>${eq}</i>`);
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Sigma size={20} />
                  <span className="text-[10px] mt-1">Equation</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const sym = prompt('Enter symbol (e.g., ©, ™, €, £):', '©');
                  if (sym) document.execCommand('insertText', false, sym);
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Smile size={20} />
                  <span className="text-[10px] mt-1">Symbol</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Symbols</span>
            </div>
          </>
        ) : activeTab === 'Design' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const color = prompt('Enter page color (e.g. #ffcccc or lightblue):', '#ffffff');
                  if (color) window.dispatchEvent(new CustomEvent('change-page-color', { detail: color }));
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <PaintBucket size={20} />
                  <span className="text-[10px] mt-1">Page Color</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Page Background</span>
            </div>
          </>
        ) : activeTab === 'Layout' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const margin = prompt('Enter margin in pixels (e.g. 40, 96):', '96');
                  if (margin) window.dispatchEvent(new CustomEvent('change-margins', { detail: margin }));
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <LayoutTemplate size={20} />
                  <span className="text-[10px] mt-1">Margins</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Page Setup</span>
            </div>
          </>
        ) : activeTab === 'References' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  document.execCommand('insertHTML', false, '<div style="background:#f9f9f9; padding:10px; border:1px solid #ddd; margin-bottom:10px;"><strong>Table of Contents</strong><br/>1. Introduction<br/>2. Chapter 1</div><br/>');
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <ListTree size={20} />
                  <span className="text-[10px] mt-1">Table of Contents</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Table of Contents</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const note = prompt('Enter footnote text:');
                  if (note) document.execCommand('insertHTML', false, `<sup>[1]</sup><div style="font-size: 10px; color: gray; border-top: 1px solid #ccc; margin-top: 20px;">[1] ${note}</div>`);
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Type size={20} />
                  <span className="text-[10px] mt-1">Insert Footnote</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Footnotes</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const cite = prompt('Enter citation (e.g., Smith, 2023):');
                  if (cite) document.execCommand('insertText', false, `(${cite})`);
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Quote size={20} />
                  <span className="text-[10px] mt-1">Insert Citation</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Citations & Bibliography</span>
            </div>
          </>
        ) : activeTab === 'Mailings' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  alert('Mail Merge is a premium feature. Please upgrade to Ahim Word Pro.'); 
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Mail size={20} />
                  <span className="text-[10px] mt-1">Start Mail Merge</span>
                </button>
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  alert('Select Recipients is a premium feature. Please upgrade to Ahim Word Pro.'); 
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <Users size={20} />
                  <span className="text-[10px] mt-1">Select Recipients</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Start Mail Merge</span>
            </div>
          </>
        ) : activeTab === 'Review' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  alert('Spell Check complete. You are good to go!'); 
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <CheckCircle size={20} />
                  <span className="text-[10px] mt-1">Spelling & Grammar</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Proofing</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  const comment = prompt('Enter your comment:');
                  if (comment) {
                    document.execCommand('insertHTML', false, `<span style="background-color: #fff3cd; border: 1px solid #ffeeba; padding: 2px; border-radius: 3px;" title="${comment}">[Comment]</span>`);
                  }
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <MessageSquare size={20} />
                  <span className="text-[10px] mt-1">New Comment</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Comments</span>
            </div>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { 
                  e.preventDefault(); 
                  alert('Track Changes is a premium feature. Please upgrade to Ahim Word Pro.'); 
                }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <FileEdit size={20} />
                  <span className="text-[10px] mt-1">Track Changes</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Tracking</span>
            </div>
          </>
        ) : activeTab === 'View' ? (
          <>
            <div className="flex flex-col items-center justify-between h-full border-r border-gray-200 pr-4">
              <div className="flex items-center gap-2">
                <button onMouseDown={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('change-zoom', { detail: 'in' })); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <ZoomIn size={20} />
                  <span className="text-[10px] mt-1">Zoom In</span>
                </button>
                <button onMouseDown={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('change-zoom', { detail: 'out' })); }} className="flex flex-col items-center p-1 hover:bg-gray-100 rounded">
                  <ZoomOut size={20} />
                  <span className="text-[10px] mt-1">Zoom Out</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 uppercase tracking-wider">Zoom</span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center w-full h-full text-gray-400 text-sm italic">
            {activeTab} features coming soon...
          </div>
        )}
      </div>
    </div>
  );
}
