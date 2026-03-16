import React, { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, query, where, onSnapshot, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../FirestoreErrorHandler';
import { Play, Plus, Trash2, MessageSquare, Cloud, CloudOff, Save, Presentation as PptIcon } from 'lucide-react';

interface Slide {
  id: string;
  content: string;
  bgColor: string;
}

interface PptEditorProps {
  user: FirebaseUser | null;
}

export default function PptEditor({ user }: PptEditorProps) {
  const [slides, setSlides] = useState<Slide[]>([{ id: '1', content: '<h1 style="font-size: 48px; text-align: center; margin-top: 100px;">Click to add title</h1><p style="text-align: center;">Click to add subtitle</p>', bgColor: '#ffffff' }]);
  const [activeId, setActiveId] = useState('1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playIndex, setPlayIndex] = useState(0);
  const [presId, setPresId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [myPres, setMyPres] = useState<{id: string, title: string}[]>([]);
  const [showPresList, setShowPresList] = useState(false);

  const activeSlide = slides.find(s => s.id === activeId);

  useEffect(() => {
    if (!user) {
      setMyPres([]);
      setPresId(null);
      return;
    }

    const q = query(
      collection(db, 'presentations'),
      where('authorId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, title: d.data().title }));
      setMyPres(docs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'presentations');
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const handleSaveEvent = () => {
      saveToCloud();
    };
    window.addEventListener('save-document', handleSaveEvent);
    return () => window.removeEventListener('save-document', handleSaveEvent);
  }, [presId, user, isSaving, slides]);

  const saveToCloud = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const title = 'Presentation ' + (presId ? presId.substring(0, 4) : 'New');
      const now = new Date().toISOString();

      if (presId) {
        await updateDoc(doc(db, 'presentations', presId), {
          slides: JSON.stringify(slides),
          updatedAt: now
        });
      } else {
        const docRef = await addDoc(collection(db, 'presentations'), {
          title,
          slides: JSON.stringify(slides),
          authorId: user.uid,
          createdAt: now,
          updatedAt: now
        });
        setPresId(docRef.id);
      }
      setLastSaved(new Date());
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'presentations');
    } finally {
      setIsSaving(false);
    }
  };

  const loadPres = (id: string, slidesDataStr: string) => {
    setPresId(id);
    try {
      const parsed = JSON.parse(slidesDataStr);
      setSlides(parsed);
      if (parsed.length > 0) setActiveId(parsed[0].id);
    } catch (e) {
      console.error("Failed to parse slides data", e);
    }
    setShowPresList(false);
  };

  const addSlide = () => {
    const newSlide = { id: Date.now().toString(), content: '<h1 style="font-size: 36px;">New Slide</h1>', bgColor: '#ffffff' };
    setSlides([...slides, newSlide]);
    setActiveId(newSlide.id);
  };

  const deleteSlide = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (slides.length <= 1) return;
    const newSlides = slides.filter(s => s.id !== id);
    setSlides(newSlides);
    if (activeId === id) setActiveId(newSlides[0].id);
  };

  const updateSlide = (content: string) => {
    setSlides(slides.map(s => s.id === activeId ? { ...s, content } : s));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPlaying) {
        if (e.key === 'Escape') setIsPlaying(false);
        if (e.key === 'ArrowRight' || e.key === ' ') {
          if (playIndex < slides.length - 1) setPlayIndex(playIndex + 1);
          else setIsPlaying(false);
        }
        if (e.key === 'ArrowLeft') {
          if (playIndex > 0) setPlayIndex(playIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, playIndex, slides.length]);

  if (isPlaying) {
    return (
      <div 
        className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer" 
        style={{ backgroundColor: slides[playIndex].bgColor }} 
        onClick={() => {
          if (playIndex < slides.length - 1) setPlayIndex(playIndex + 1);
          else setIsPlaying(false);
        }}
      >
        <div 
          className="w-full h-full p-20 flex flex-col" 
          dangerouslySetInnerHTML={{ __html: slides[playIndex].content }} 
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#f3f2f1] relative">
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
                onClick={() => setShowPresList(!showPresList)}
                className="text-[10px] font-bold text-[#b7472a] hover:underline"
              >
                My Presentations ({myPres.length})
              </button>
              <button 
                onClick={saveToCloud}
                disabled={isSaving}
                className="flex items-center gap-1 px-3 py-0.5 bg-[#b7472a] text-white text-[10px] font-bold rounded hover:bg-[#8e3721] disabled:opacity-50 transition-colors"
              >
                <Save size={10} /> {isSaving ? 'Saving...' : 'Save to Cloud'}
              </button>
            </>
          )}
          <button 
            onClick={() => setIsPlaying(true)}
            className="flex items-center gap-1 px-3 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-bold rounded hover:bg-gray-200 transition-colors"
          >
            <Play size={10} /> Slideshow
          </button>
        </div>
      </div>

      {/* Presentation List Overlay */}
      {showPresList && (
        <div className="absolute top-8 right-4 w-64 bg-white shadow-xl border border-gray-200 rounded-lg z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-100 font-bold text-xs text-gray-600">My Cloud Presentations</div>
          <div className="max-h-64 overflow-y-auto">
            {myPres.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400 italic">No presentations found</div>
            ) : (
              myPres.map(p => (
                <button
                  key={p.id}
                  onClick={async () => {
                    const snap = await getDoc(doc(db, 'presentations', p.id));
                    if (snap.exists()) loadPres(p.id, snap.data().slides);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-xs flex items-center gap-2 border-b border-gray-50 last:border-0"
                >
                  <PptIcon size={14} className="text-[#b7472a]" />
                  <span className="truncate">{p.title}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Slide Thumbnails */}
        <div className="w-48 bg-white border-r border-gray-200 flex flex-col overflow-y-auto no-scrollbar">
          <div className="p-2 sticky top-0 bg-white z-10">
            <button onClick={addSlide} className="w-full flex items-center justify-center gap-2 text-[#b7472a] hover:bg-orange-50 py-1.5 rounded transition-colors text-xs font-semibold border border-transparent hover:border-orange-200">
              <Plus size={14} /> New Slide
            </button>
          </div>
          <div className="flex-1 p-2 space-y-2">
            {slides.map((slide, i) => (
              <div key={slide.id} className="flex gap-2 items-start">
                <span className="text-[10px] text-gray-400 mt-2 w-3 text-right">{i + 1}</span>
                <div
                  onClick={() => setActiveId(slide.id)}
                  className={`relative flex-1 aspect-video bg-white rounded cursor-pointer border-2 overflow-hidden group transition-all ${activeId === slide.id ? 'border-[#b7472a]' : 'border-gray-200 hover:border-gray-400'}`}
                  style={{ backgroundColor: slide.bgColor }}
                >
                  {slides.length > 1 && (
                    <button 
                      onClick={(e) => deleteSlide(slide.id, e)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <Trash2 size={10} />
                    </button>
                  )}
                  <div 
                    className="scale-[0.15] origin-top-left w-[666%] h-[666%] p-4 pointer-events-none" 
                    dangerouslySetInnerHTML={{ __html: slide.content }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Main Slide Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-auto p-12 flex items-center justify-center no-scrollbar">
            {activeSlide && (
              <div
                contentEditable
                onBlur={(e) => updateSlide(e.currentTarget.innerHTML)}
                className="w-[960px] h-[540px] shadow-[0_0_20px_rgba(0,0,0,0.1)] p-12 outline-none text-xl leading-relaxed overflow-hidden transition-colors duration-300 relative"
                style={{ backgroundColor: activeSlide.bgColor }}
                dangerouslySetInnerHTML={{ __html: activeSlide.content }}
              />
            )}
          </div>
          
          {/* Notes Area */}
          <div className="h-24 bg-white border-t border-gray-200 flex flex-col">
            <div className="px-4 py-1 border-b border-gray-100 flex items-center gap-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              <MessageSquare size={12} /> Notes
            </div>
            <textarea 
              className="flex-1 p-3 text-sm outline-none resize-none placeholder:text-gray-300"
              placeholder="Click to add notes"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
