import React, { useRef, useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, query, where, onSnapshot, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../FirestoreErrorHandler';
import { Cloud, CloudOff, Save, FileText, CheckCircle } from 'lucide-react';
import * as mammoth from 'mammoth';

interface WordEditorProps {
  user: FirebaseUser | null;
}

export default function WordEditor({ user }: WordEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [wordCount, setWordCount] = useState(0);
  const [docId, setDocId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [myDocs, setMyDocs] = useState<{id: string, title: string}[]>([]);
  const [showDocList, setShowDocList] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [pageColor, setPageColor] = useState('#ffffff');
  const [margins, setMargins] = useState('96px');

  const handleInput = () => {
    const text = editorRef.current?.innerText || '';
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    setWordCount(words.length);
  };

  useEffect(() => {
    if (!user) {
      setMyDocs([]);
      setDocId(null);
      return;
    }

    const q = query(
      collection(db, 'documents'),
      where('authorId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, title: d.data().title }));
      setMyDocs(docs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'documents');
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const handleSaveEvent = () => saveToCloud();
    const handleNewDoc = () => {
      if (editorRef.current) editorRef.current.innerHTML = '';
      setDocId(null);
      setWordCount(0);
    };
    const handleOpenDoc = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.docx,.txt,.html';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          if (file.name.endsWith('.docx')) {
            const reader = new FileReader();
            reader.onload = async (e) => {
              const arrayBuffer = e.target?.result as ArrayBuffer;
              try {
                const result = await mammoth.convertToHtml({ arrayBuffer });
                if (editorRef.current) {
                  editorRef.current.innerHTML = result.value;
                  handleInput();
                }
              } catch (error) {
                console.error("Error parsing DOCX:", error);
                alert("Failed to open the Word document.");
              }
            };
            reader.readAsArrayBuffer(file);
          } else {
            const reader = new FileReader();
            reader.onload = (e) => {
              if (editorRef.current) {
                editorRef.current.innerHTML = e.target?.result as string;
                handleInput();
              }
            };
            reader.readAsText(file);
          }
        }
      };
      input.click();
    };
    const handleZoom = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setZoomLevel(prev => detail === 'in' ? Math.min(prev + 0.1, 2) : Math.max(prev - 0.1, 0.5));
    };
    const handlePageColor = (e: Event) => {
      const color = (e as CustomEvent).detail;
      if (color) setPageColor(color);
    };
    const handleMargins = (e: Event) => {
      const margin = (e as CustomEvent).detail;
      if (margin) setMargins(`${margin}px`);
    };

    window.addEventListener('save-document', handleSaveEvent);
    window.addEventListener('new-document', handleNewDoc);
    window.addEventListener('open-document', handleOpenDoc);
    window.addEventListener('change-zoom', handleZoom);
    window.addEventListener('change-page-color', handlePageColor);
    window.addEventListener('change-margins', handleMargins);

    return () => {
      window.removeEventListener('save-document', handleSaveEvent);
      window.removeEventListener('new-document', handleNewDoc);
      window.removeEventListener('open-document', handleOpenDoc);
      window.removeEventListener('change-zoom', handleZoom);
      window.removeEventListener('change-page-color', handlePageColor);
      window.removeEventListener('change-margins', handleMargins);
    };
  }, [docId, user, isSaving]); // Need dependencies because saveToCloud uses them

  const saveToCloud = async () => {
    if (!user || !editorRef.current) return;
    setIsSaving(true);
    try {
      const content = editorRef.current.innerHTML;
      const title = editorRef.current.innerText.split('\n')[0].substring(0, 50) || 'Untitled Document';
      const now = new Date().toISOString();

      if (docId) {
        await updateDoc(doc(db, 'documents', docId), {
          title,
          content,
          updatedAt: now
        });
      } else {
        const docRef = await addDoc(collection(db, 'documents'), {
          title,
          content,
          authorId: user.uid,
          createdAt: now,
          updatedAt: now
        });
        setDocId(docRef.id);
      }
      setLastSaved(new Date());
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'documents');
    } finally {
      setIsSaving(false);
    }
  };

  const loadDoc = (id: string, content: string) => {
    setDocId(id);
    if (editorRef.current) {
      editorRef.current.innerHTML = content;
      handleInput();
    }
    setShowDocList(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#f3f2f1]">
      {/* Cloud Status Bar */}
      <div className="h-8 bg-white border-b border-gray-200 flex items-center px-4 justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
            {user ? (
              <div className="flex items-center gap-1 text-green-600">
                <Cloud size={12} /> Connected
              </div>
            ) : (
              <div className="flex items-center gap-1 text-gray-400">
                <CloudOff size={12} /> Sign in to save
              </div>
            )}
          </div>
          {lastSaved && (
            <span className="text-[10px] text-gray-400">
              Last saved: {lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {user && (
            <>
              <button 
                onClick={() => setShowDocList(!showDocList)}
                className="text-[10px] font-bold text-blue-600 hover:underline"
              >
                My Documents ({myDocs.length})
              </button>
              <button 
                onClick={saveToCloud}
                disabled={isSaving}
                className="flex items-center gap-1 px-3 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <Save size={10} /> {isSaving ? 'Saving...' : 'Save to Cloud'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Document List Overlay */}
      {showDocList && (
        <div className="absolute top-8 right-4 w-64 bg-white shadow-xl border border-gray-200 rounded-lg z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-100 font-bold text-xs text-gray-600">My Cloud Documents</div>
          <div className="max-h-64 overflow-y-auto">
            {myDocs.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400 italic">No documents found</div>
            ) : (
              myDocs.map(d => (
                <button
                  key={d.id}
                  onClick={async () => {
                    const snap = await getDoc(doc(db, 'documents', d.id));
                    if (snap.exists()) loadDoc(d.id, snap.data().content);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-xs flex items-center gap-2 border-b border-gray-50 last:border-0"
                >
                  <FileText size={14} className="text-blue-600" />
                  <span className="truncate">{d.title}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Ruler */}
      <div className="h-8 bg-white border-b border-gray-200 flex items-end px-[calc(50%-408px)] relative overflow-hidden">
        <div className="flex-1 h-4 border-l border-gray-300 relative">
          {Array.from({ length: 17 }).map((_, i) => (
            <div key={i} className="absolute h-2 border-l border-gray-300 bottom-0" style={{ left: `${(i / 16) * 100}%` }}>
              <span className="absolute -top-4 -left-1 text-[9px] text-gray-400">{i}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-12 flex justify-center no-scrollbar">
        <div className="relative" style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center', transition: 'transform 0.2s' }}>
          {/* Page Shadow/Border */}
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            className="w-[816px] min-h-[1056px] shadow-[0_0_10px_rgba(0,0,0,0.1)] outline-none text-[11pt] font-['Calibri',sans-serif] leading-normal text-[#323130] text-justify"
            style={{ 
              minHeight: '1056px',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.1)',
              backgroundColor: pageColor,
              padding: margins
            }}
          />
          
          {/* Page Number Indicator (Floating) */}
          <div className="absolute -left-24 top-0 text-[10px] text-gray-400 font-medium uppercase tracking-widest vertical-text">
            Page 1
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="h-6 bg-[#2b579a] text-white flex items-center justify-between px-4 text-[11px]">
        <div className="flex items-center gap-4">
          <span className="hover:bg-white/10 px-2 py-0.5 cursor-pointer rounded">Page 1 of 1</span>
          <span className="hover:bg-white/10 px-2 py-0.5 cursor-pointer rounded">{wordCount} words</span>
          <span className="hover:bg-white/10 px-2 py-0.5 cursor-pointer rounded flex items-center gap-1">
            <CheckCircle size={10} /> English (US)
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.1))} className="hover:bg-white/10 p-0.5 rounded">-</button>
            <input 
              type="range" 
              min="50" 
              max="200" 
              value={Math.round(zoomLevel * 100)} 
              onChange={(e) => setZoomLevel(parseInt(e.target.value) / 100)}
              className="w-24 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer"
            />
            <button onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.1))} className="hover:bg-white/10 p-0.5 rounded">+</button>
            <span className="w-8 text-right">{Math.round(zoomLevel * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
