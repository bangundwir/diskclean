import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Loader2, Folder, HardDrive, File, AlertCircle, Calculator, ChevronRight, Lock } from "lucide-react";

interface DiskInfo {
  filesystem: string;
  size: string;
  used: string;
  avail: string;
  usePercent: string;
  mounted: string;
}

interface ItemInfo {
  name: string;
  isDirectory: boolean;
  size: number;
  path: string;
  error?: boolean;
}

export function App() {
  const [disk, setDisk] = useState<DiskInfo | null>(null);
  const [currentPath, setCurrentPath] = useState("C:/");
  const [items, setItems] = useState<ItemInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemSizes, setItemSizes] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/disk")
      .then(res => res.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setDisk(data);
      })
      .catch(e => console.error("Disk fetch error:", e));
  }, []);

  const fetchList = async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/list?path=${encodeURIComponent(path)}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setItems(data.items);
      setCurrentPath(path);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(currentPath);
  }, []);

  const loadSize = async (path: string) => {
    if (itemSizes[path] || itemSizes[path] === 'Memproses...') return;

    setItemSizes(prev => ({ ...prev, [path]: 'Memproses...' }));
    try {
      const res = await fetch(`/api/size?path=${encodeURIComponent(path)}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setItemSizes(prev => ({ ...prev, [path]: data.size || '0 B' }));
    } catch (_e) {
      setItemSizes(prev => ({ ...prev, [path]: 'Gagal' }));
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleNavigateUp = () => {
    const parts = currentPath.split('/').filter(Boolean);
    if (parts.length > 1) {
      parts.pop();
      const parent = parts.join('/') + '/';
      fetchList(parent);
    } else {
      fetchList("C:/");
    }
  };

  const getBreadcrumbs = () => {
    const parts = currentPath.split('/').filter(Boolean);
    let pathAcc = "";
    return parts.map((part, index) => {
      pathAcc += part + "/";
      const isLast = index === parts.length - 1;
      const navPath = pathAcc;
      return (
        <span key={index} className="flex items-center">
          <button
            onClick={() => !isLast && fetchList(navPath)}
            className={`hover:underline truncate max-w-[100px] sm:max-w-none ${isLast ? 'font-bold text-gray-900 cursor-default' : 'text-blue-600 cursor-pointer'}`}
          >
            {part}
          </button>
          {!isLast && <ChevronRight className="w-4 h-4 mx-1 text-gray-400 flex-shrink-0" />}
        </span>
      );
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-10">
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 max-w-5xl flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
            <HardDrive className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Penyimpanan PC</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-5xl space-y-6">
        {/* Disk Info Header */}
        {disk && (
          <Card className="border shadow-sm overflow-hidden bg-white">
            <CardHeader className="bg-blue-50/50 pb-4 border-b">
              <CardTitle className="text-lg flex justify-between items-center">
                <span>Status Drive C:</span>
                <span className="text-2xl font-black text-blue-600">{disk.usePercent}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="w-full bg-slate-100 rounded-full h-3 mb-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${parseInt(disk.usePercent) > 90 ? 'bg-red-500' : 'bg-blue-500'}`}
                  style={{ width: disk.usePercent }}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between text-sm text-slate-600">
                <p>Terpakai: <span className="font-semibold text-slate-800">{disk.used}</span> dari {disk.size}</p>
                <p>Tersisa: <span className="font-semibold text-emerald-600">{disk.avail}</span></p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* File Browser */}
        <Card className="border shadow-sm bg-white overflow-hidden">
          <div className="bg-slate-50 border-b px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 text-sm text-slate-700 overflow-x-auto whitespace-nowrap pb-1 sm:pb-0 hide-scrollbar">
              {getBreadcrumbs()}
            </div>
            {currentPath !== "C:/" && currentPath !== "C:" && (
              <button
                onClick={handleNavigateUp}
                className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 bg-white border shadow-sm hover:bg-slate-50 rounded-md transition-colors w-fit"
              >
                Kembali ↑
              </button>
            )}
          </div>

          <div className="p-0">
            {error && (
              <div className="p-4 m-4 bg-red-50 text-red-700 border border-red-200 rounded-md flex gap-2 items-start">
                 <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                 <p className="text-sm">{error}</p>
              </div>
            )}

            {loading && !error ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-3">
                <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
                <p className="font-medium animate-pulse">Memuat folder...</p>
              </div>
            ) : (
              <div className="divide-y max-h-[60vh] overflow-y-auto w-full">
                {/* Table Header */}
                <div className="hidden sm:flex items-center px-4 py-3 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider sticky top-0 z-10 border-b">
                  <div className="flex-1">Nama Folder/File</div>
                  <div className="w-32 text-right">Ukuran</div>
                  <div className="w-32 text-right">Aksi</div>
                </div>

                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:py-3 transition-colors ${item.error ? 'bg-slate-50/50' : 'hover:bg-blue-50/30'}`}
                  >
                    {/* Item Name & Icon */}
                    <div
                      className={`flex flex-1 items-center gap-3 w-full sm:w-auto overflow-hidden ${item.isDirectory && !item.error ? 'cursor-pointer hover:text-blue-600 group' : ''}`}
                      onClick={() => !item.error && item.isDirectory && fetchList(item.path + '/')}
                    >
                      <div className="p-2 rounded-lg bg-slate-100 group-hover:bg-blue-100 transition-colors">
                        {item.error ? (
                          <Lock className="h-5 w-5 text-slate-400" />
                        ) : item.isDirectory ? (
                          <Folder className="h-5 w-5 text-amber-500" />
                        ) : (
                          <File className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                      <span className={`font-medium truncate ${item.error ? 'text-slate-400' : 'text-slate-700'}`} title={item.name}>
                        {item.name}
                      </span>
                    </div>

                    {/* Meta Data Data */}
                    <div className="mt-3 sm:mt-0 flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto px-1 sm:px-0">
                      {/* Mobile Label */}
                      <span className="sm:hidden text-xs text-slate-400 uppercase tracking-wide font-semibold">Ukuran:</span>

                      {item.isDirectory ? (
                        itemSizes[item.path] ? (
                          <div className="flex justify-end gap-3 w-full sm:w-64 items-center">
                            <span className={`text-sm font-mono whitespace-nowrap w-24 text-right sm:pr-4 ${itemSizes[item.path] === 'Memproses...' ? 'text-blue-500 animate-pulse' : 'text-slate-700 font-bold'}`}>
                              {itemSizes[item.path]}
                            </span>
                            <div className="w-32 hidden sm:block"></div>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-3 w-full sm:w-64 items-center">
                            <span className="text-sm text-slate-400 font-mono w-24 text-right sm:pr-4 hidden sm:inline-block">--</span>
                            <div className="w-auto sm:w-32 flex justify-end">
                              <button
                                onClick={(e) => { e.stopPropagation(); loadSize(item.path); }}
                                disabled={item.error}
                                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 border border-slate-200 bg-white rounded-md text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                              >
                                <Calculator className="w-3.5 h-3.5" />
                                <span>Hitung Ukuran</span>
                              </button>
                            </div>
                          </div>
                        )
                      ) : (
                        <div className="flex justify-end gap-3 w-full sm:w-64 items-center">
                          <span className="text-sm text-slate-500 font-mono w-full sm:w-24 text-right sm:pr-4">
                            {formatSize(item.size)}
                          </span>
                          <div className="w-32 hidden sm:block"></div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {items.length === 0 && !error && !loading && (
                  <div className="py-16 text-center">
                    <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                      <Folder size={32} />
                    </div>
                    <p className="text-slate-500 font-medium">Folder ini kosong</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}

export default App;