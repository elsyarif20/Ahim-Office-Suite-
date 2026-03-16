import React, { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, query, where, onSnapshot, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../FirestoreErrorHandler';
import { Plus, Cloud, CloudOff, Save, Table as TableIcon } from 'lucide-react';

interface ExcelEditorProps {
  user: FirebaseUser | null;
}

const ROWS = 50;
const COLS = 26;

export default function ExcelEditor({ user }: ExcelEditorProps) {
  const [activeCell, setActiveCell] = useState<{r: number, c: number}>({r: 0, c: 0});
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [mySheets, setMySheets] = useState<{id: string, title: string}[]>([]);
  const [showSheetList, setShowSheetList] = useState(false);
  const [data, setData] = useState<string[][]>(Array(ROWS).fill(0).map(() => Array(COLS).fill('')));

  useEffect(() => {
    if (!user) {
      setMySheets([]);
      setSheetId(null);
      return;
    }

    const q = query(
      collection(db, 'spreadsheets'),
      where('authorId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, title: d.data().title }));
      setMySheets(docs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'spreadsheets');
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const handleSaveEvent = () => {
      saveToCloud();
    };
    window.addEventListener('save-document', handleSaveEvent);
    return () => window.removeEventListener('save-document', handleSaveEvent);
  }, [sheetId, user, isSaving, data]);

  const saveToCloud = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const title = 'Spreadsheet ' + (sheetId ? sheetId.substring(0, 4) : 'New');
      const now = new Date().toISOString();

      if (sheetId) {
        await updateDoc(doc(db, 'spreadsheets', sheetId), {
          data: JSON.stringify(data),
          updatedAt: now
        });
      } else {
        const docRef = await addDoc(collection(db, 'spreadsheets'), {
          title,
          data: JSON.stringify(data),
          authorId: user.uid,
          createdAt: now,
          updatedAt: now
        });
        setSheetId(docRef.id);
      }
      setLastSaved(new Date());
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'spreadsheets');
    } finally {
      setIsSaving(false);
    }
  };

  const loadSheet = (id: string, sheetDataStr: string) => {
    setSheetId(id);
    try {
      const parsed = JSON.parse(sheetDataStr);
      setData(parsed);
    } catch (e) {
      console.error("Failed to parse sheet data", e);
    }
    setShowSheetList(false);
  };

  const updateCell = (r: number, c: number, val: string) => {
    const newData = [...data];
    newData[r] = [...newData[r]];
    newData[r][c] = val;
    setData(newData);
  };

  const activeCellLabel = `${String.fromCharCode(65 + activeCell.c)}${activeCell.r + 1}`;

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Cloud Status Bar */}
      <div className="h-8 bg-[#f3f2f1] border-b border-gray-200 flex items-center px-4 justify-between">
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
                onClick={() => setShowSheetList(!showSheetList)}
                className="text-[10px] font-bold text-[#107c41] hover:underline"
              >
                My Sheets ({mySheets.length})
              </button>
              <button 
                onClick={saveToCloud}
                disabled={isSaving}
                className="flex items-center gap-1 px-3 py-0.5 bg-[#107c41] text-white text-[10px] font-bold rounded hover:bg-[#0b5a30] disabled:opacity-50 transition-colors"
              >
                <Save size={10} /> {isSaving ? 'Saving...' : 'Save to Cloud'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sheet List Overlay */}
      {showSheetList && (
        <div className="absolute top-8 right-4 w-64 bg-white shadow-xl border border-gray-200 rounded-lg z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-100 font-bold text-xs text-gray-600">My Cloud Sheets</div>
          <div className="max-h-64 overflow-y-auto">
            {mySheets.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400 italic">No sheets found</div>
            ) : (
              mySheets.map(s => (
                <button
                  key={s.id}
                  onClick={async () => {
                    const snap = await getDoc(doc(db, 'spreadsheets', s.id));
                    if (snap.exists()) loadSheet(s.id, snap.data().data);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-xs flex items-center gap-2 border-b border-gray-50 last:border-0"
                >
                  <TableIcon size={14} className="text-[#107c41]" />
                  <span className="truncate">{s.title}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Formula Bar */}
      <div className="h-9 border-b border-gray-200 flex items-center px-1 bg-white">
        <div className="w-12 h-7 flex items-center justify-center text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 rounded">
          {activeCellLabel}
        </div>
        <div className="w-8 h-full flex items-center justify-center italic text-gray-400 font-serif text-sm border-r border-gray-200 ml-1">
          fx
        </div>
        <input 
          type="text"
          value={data[activeCell.r][activeCell.c]}
          onChange={(e) => updateCell(activeCell.r, activeCell.c, e.target.value)}
          className="flex-1 h-full px-3 outline-none text-sm"
          placeholder=""
        />
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto bg-[#f3f2f1]">
        <table className="border-collapse bg-white table-fixed">
          <thead>
            <tr>
              <th className="w-10 h-6 bg-[#f8f9fa] border border-gray-300 sticky top-0 left-0 z-30"></th>
              {Array(COLS).fill(0).map((_, i) => (
                <th key={i} className="w-24 h-6 bg-[#f8f9fa] border border-gray-300 text-[10px] font-normal text-gray-500 sticky top-0 z-20">
                  {String.fromCharCode(65 + i)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, r) => (
              <tr key={r}>
                <td className="w-10 h-6 bg-[#f8f9fa] border border-gray-300 text-[10px] font-normal text-gray-500 text-center sticky left-0 z-20">
                  {r + 1}
                </td>
                {row.map((cell, c) => {
                  const isActive = activeCell.r === r && activeCell.c === c;
                  return (
                    <td 
                      key={c}
                      onClick={() => setActiveCell({r, c})}
                      className={`w-24 h-6 border border-gray-200 relative p-0 ${isActive ? 'ring-2 ring-[#107c41] z-10' : ''}`}
                    >
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) => updateCell(r, c, e.target.value)}
                        className="w-full h-full px-1 outline-none text-xs"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sheet Tabs */}
      <div className="h-8 bg-[#f3f2f1] border-t border-gray-200 flex items-center px-2 gap-1">
        <div className="flex items-center bg-white h-full px-4 border-r border-gray-300 text-xs font-medium text-[#107c41] border-t-2 border-t-[#107c41]">
          Sheet1
        </div>
        <button className="p-1 hover:bg-gray-200 rounded text-gray-600">
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
