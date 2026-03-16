import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Table, 
  Presentation, 
  File as FilePdf, 
  Grid, 
  Search, 
  Settings, 
  HelpCircle, 
  User,
  Bell,
  LogIn,
  LogOut
} from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, login, logout } from './firebase';
import WordEditor from './components/WordEditor';
import ExcelEditor from './components/ExcelEditor';
import PptEditor from './components/PptEditor';
import PdfViewer from './components/PdfViewer';
import Ribbon from './components/Ribbon';

type AppType = 'word' | 'excel' | 'ppt' | 'pdf';

export default function App() {
  const [activeApp, setActiveApp] = useState<AppType>('word');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const appColors = {
    word: '#2b579a',
    excel: '#217346',
    ppt: '#b7472a',
    pdf: '#b30b00'
  };

  const appNames = {
    word: 'Word',
    excel: 'Excel',
    ppt: 'PowerPoint',
    pdf: 'PDF Reader'
  };

  if (!isAuthReady) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#f3f2f1]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#f3f2f1] text-[#323130] overflow-hidden font-sans select-none">
      {/* Microsoft 365 Top Bar */}
      <header 
        className="h-12 flex items-center justify-between px-4 text-white z-50"
        style={{ backgroundColor: appColors[activeApp] }}
      >
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-black/10 rounded transition-colors">
            <Grid size={20} />
          </button>
          <div className="font-semibold text-lg flex items-center gap-2">
            <img 
              src="/logo.png" 
              alt="Ahim Office Suite Logo" 
              className="h-6 w-6 rounded-full object-cover bg-white shadow-sm" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }} 
            />
            {appNames[activeApp]}
            <span className="font-normal opacity-80 text-sm">| Ahim Suite</span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl mx-8">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70 group-focus-within:text-gray-500" size={16} />
            <input 
              type="text" 
              placeholder="Search" 
              className="w-full bg-black/10 hover:bg-black/20 focus:bg-white focus:text-gray-900 rounded px-10 py-1.5 outline-none transition-all placeholder:text-white/70 focus:placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-black/10 rounded"><Bell size={18} /></button>
          <button className="p-2 hover:bg-black/10 rounded"><Settings size={18} /></button>
          <button className="p-2 hover:bg-black/10 rounded"><HelpCircle size={18} /></button>
          
          {user ? (
            <div className="flex items-center gap-2 ml-2">
              <button 
                onClick={logout}
                className="p-2 hover:bg-black/10 rounded flex items-center gap-2 text-xs font-medium"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border border-white/30">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
                ) : (
                  <User size={18} />
                )}
              </div>
            </div>
          ) : (
            <button 
              onClick={login}
              className="ml-2 px-4 py-1 rounded bg-white/20 hover:bg-white/30 transition-colors flex items-center gap-2 text-sm font-medium border border-white/30"
            >
              <LogIn size={18} /> Sign In
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* App Launcher Sidebar */}
        <aside className="w-12 bg-white border-r border-gray-200 flex flex-col items-center py-4 gap-4 z-40">
          <div className="mb-2">
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="w-8 h-8 rounded-full object-cover shadow-sm" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }} 
            />
          </div>
          <button 
            onClick={() => setActiveApp('word')}
            className={`p-2 rounded transition-all ${activeApp === 'word' ? 'bg-blue-50 text-[#2b579a]' : 'text-gray-500 hover:bg-gray-100'}`}
            title="Word"
          >
            <FileText size={24} />
          </button>
          <button 
            onClick={() => setActiveApp('excel')}
            className={`p-2 rounded transition-all ${activeApp === 'excel' ? 'bg-green-50 text-[#217346]' : 'text-gray-500 hover:bg-gray-100'}`}
            title="Excel"
          >
            <Table size={24} />
          </button>
          <button 
            onClick={() => setActiveApp('ppt')}
            className={`p-2 rounded transition-all ${activeApp === 'ppt' ? 'bg-orange-50 text-[#b7472a]' : 'text-gray-500 hover:bg-gray-100'}`}
            title="PowerPoint"
          >
            <Presentation size={24} />
          </button>
          <button 
            onClick={() => setActiveApp('pdf')}
            className={`p-2 rounded transition-all ${activeApp === 'pdf' ? 'bg-red-50 text-[#b30b00]' : 'text-gray-500 hover:bg-gray-100'}`}
            title="PDF Reader"
          >
            <FilePdf size={24} />
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Ribbon Area */}
          <Ribbon activeApp={activeApp} />

          {/* Editor Area */}
          <div className="flex-1 bg-[#f3f2f1] overflow-hidden relative">
            {activeApp === 'word' && <WordEditor user={user} />}
            {activeApp === 'excel' && <ExcelEditor user={user} />}
            {activeApp === 'ppt' && <PptEditor user={user} />}
            {activeApp === 'pdf' && <PdfViewer />}
          </div>
        </main>
      </div>

      {/* Office 365 Status Bar */}
      <footer className="h-6 bg-white border-t border-gray-200 flex items-center justify-between px-4 text-[11px] text-gray-600 z-50">
        <div className="flex items-center gap-4">
          <span>{user ? 'Connected' : 'Offline'}</span>
          {activeApp === 'word' && <span>Page 1 of 1</span>}
          {activeApp === 'excel' && <span>Average: 0 | Count: 0 | Sum: 0</span>}
        </div>
        <div className="flex items-center gap-4">
          <span>100%</span>
          <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="w-1/2 h-full bg-gray-400"></div>
          </div>
          <span>Accessibility: Investigate</span>
        </div>
      </footer>
    </div>
  );
}
