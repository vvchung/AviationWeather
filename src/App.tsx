/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Cloud, Info, History, RefreshCcw, X, CloudSun, Wind, Droplets } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeCloud, CloudAnalysis } from './lib/gemini';

const translations = {
  zh: {
    title: '航空氣象觀測',
    subtitle: 'AI 輔助研判',
    heroTitle: '掌握天候 精準研判',
    heroSubtitle: 'AI 氣象官當值',
    startCamera: '啟動即時觀測',
    uploadPhoto: '上傳觀測照片',
    mottoTitle: '氣象官格言',
    mottoText: '「氣象觀測員是飛行員的眼睛，精準的研判是飛行安全的唯一基石。」',
    generaTitle: '氣象觀測：十大雲屬',
    resultTitle: '觀測研判結果',
    reObserve: '重新觀測',
    speciesLabel: '雲種：',
    weatherPrediction: '天氣研判',
    funFact: '專業小知識',
    altitudeJudgment: '飛行高度研判',
    descriptionTitle: '專業描述與飛行影響',
    reAnalyze: '重新進行研判',
    historyTitle: '觀測紀錄',
    filterAll: '全部',
    filterLow: '低雲',
    filterMiddle: '中雲',
    filterHigh: '高雲',
    filterVertical: '直展',
    noRecords: '尚無符合條件的紀錄',
    clearHistory: '清除所有紀錄',
    confirmClear: '確認清除',
    cancel: '取消',
    lowLayer: '低雲層',
    middleLayer: '中雲層',
    highLayer: '高雲層',
    verticalCloud: '直展雲',
    cameraError: '無法存取相機。請檢查權限設定。',
    analysisError: '氣象研判分析失敗。請重新嘗試。',
    analyzing: 'AI 氣象官研判中...',
  },
  en: {
    title: 'Aviation Weather',
    subtitle: 'AI Analysis Assistant',
    heroTitle: 'Master the Weather',
    heroSubtitle: 'Weather Observation AI',
    startCamera: 'Start Real-time Obs',
    uploadPhoto: 'Upload Photo',
    mottoTitle: 'Weather Motto',
    mottoText: '「Observers are the pilot\'s eyes; precise judgment is the cornerstone of safety.」',
    generaTitle: 'Ten Cloud Genera',
    resultTitle: 'Observation Result',
    reObserve: 'Re-observe',
    speciesLabel: 'Species: ',
    weatherPrediction: 'Prediction',
    funFact: 'Fun Fact',
    altitudeJudgment: 'Altitude Range',
    descriptionTitle: 'Description & Impact',
    reAnalyze: 'Re-analyze',
    historyTitle: 'History',
    filterAll: 'All',
    filterLow: 'Low',
    filterMiddle: 'Middle',
    filterHigh: 'High',
    filterVertical: 'Vert',
    noRecords: 'No matching records',
    clearHistory: 'Clear History',
    confirmClear: 'Confirm',
    cancel: 'Cancel',
    lowLayer: 'Low Layer',
    middleLayer: 'Middle Layer',
    highLayer: 'High Layer',
    verticalCloud: 'Vertical Cloud',
    cameraError: 'Camera access failed. Check permissions.',
    analysisError: 'Analysis failed. Please try again.',
    analyzing: 'AI Analyzing...',
  }
};

interface HistoryItem {
  id: string;
  image: string;
  analysis: CloudAnalysis;
  timestamp: number;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<CloudAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [altitudeFilter, setAltitudeFilter] = useState<string>('All');
  const [cameraActive, setCameraActive] = useState(false);
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [error, setError] = useState<string | null>(null);

  const t = translations[lang];

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('airforce_weather_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('airforce_weather_history', JSON.stringify(history));
  }, [history]);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(t.cameraError);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        stopCamera();
        handleAnalyze(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setImage(dataUrl);
        handleAnalyze(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (imgData: string) => {
    setIsAnalyzing(true);
    setAnalysis(null);
    setError(null);
    try {
      const result = await analyzeCloud(imgData, lang);
      setAnalysis(result);
      
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        image: imgData,
        analysis: result,
        timestamp: Date.now(),
      };
      setHistory(prev => [newItem, ...prev].slice(0, 20));
    } catch (err) {
      console.error('Analysis error:', err);
      setError(t.analysisError);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setAnalysis(null);
    setError(null);
    setIsAnalyzing(false);
  };

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('airforce_weather_history');
    setShowClearConfirm(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 selection:bg-blue-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#003366] border-b border-blue-900 px-4 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white p-1.5 rounded-lg shadow-inner">
            <Cloud className="text-[#003366] w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-black text-lg tracking-tight text-white leading-none">{t.title}</h1>
            <span className="text-[10px] text-blue-200 font-bold uppercase tracking-widest">{t.subtitle}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-black rounded-full border border-white/20 transition-all uppercase tracking-widest"
          >
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 hover:bg-blue-800 rounded-full transition-colors relative"
          >
            <History className="w-6 h-6 text-white" />
            {history.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full border-2 border-[#003366]" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-24">
        <AnimatePresence mode="wait">
          {!image && !cameraActive && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-8 mt-8"
            >
              <div className="text-center space-y-4">
                <div className="inline-flex p-5 bg-blue-50 rounded-full text-[#003366] mb-2 shadow-inner border border-blue-100">
                  <CloudSun className="w-16 h-16" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-3xl font-black text-slate-900">{t.heroTitle}</h2>
                  <p className="text-slate-500 text-lg font-medium leading-snug">{t.heroSubtitle}</p>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={startCamera}
                  className="flex flex-col items-center justify-center gap-4 p-10 bg-[#003366] text-white rounded-[2.5rem] shadow-2xl shadow-blue-900/20 hover:bg-[#004080] transition-all active:scale-95 group"
                >
                  <Camera className="w-12 h-12 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-xl">{t.startCamera}</span>
                </button>

                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-3 p-5 bg-white border-2 border-slate-200 rounded-3xl hover:border-blue-400 transition-all active:scale-95 shadow-sm"
                >
                  <Upload className="w-6 h-6 text-slate-400" />
                  <span className="font-bold text-slate-700">{t.uploadPhoto}</span>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              <div className="mt-4 p-6 bg-white rounded-[2rem] border-l-8 border-l-[#003366] shadow-md relative overflow-hidden">
                <div className="flex items-center gap-2 mb-3">
                  <Info className="w-5 h-5 text-blue-600" />
                  <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">{t.mottoTitle}</h3>
                </div>
                <p className="text-slate-700 leading-relaxed font-bold italic">
                  {t.mottoText}
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest px-2 flex items-center gap-2">
                  <div className="w-1 h-4 bg-[#003366] rounded-full" />
                  {t.generaTitle}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    lang === 'zh' ? '卷雲 (Ci)' : 'Cirrus (Ci)', 
                    lang === 'zh' ? '卷積雲 (Cc)' : 'Cirrocumulus (Cc)', 
                    lang === 'zh' ? '卷層雲 (Cs)' : 'Cirrostratus (Cs)',
                    lang === 'zh' ? '高積雲 (Ac)' : 'Altocumulus (Ac)', 
                    lang === 'zh' ? '高層雲 (As)' : 'Altostratus (As)', 
                    lang === 'zh' ? '雨層雲 (Ns)' : 'Nimbostratus (Ns)',
                    lang === 'zh' ? '層積雲 (Sc)' : 'Stratocumulus (Sc)', 
                    lang === 'zh' ? '層雲 (St)' : 'Stratus (St)', 
                    lang === 'zh' ? '積雲 (Cu)' : 'Cumulus (Cu)', 
                    lang === 'zh' ? '積雨雲 (Cb)' : 'Cumulonimbus (Cb)'
                  ].map(type => (
                    <div key={type} className="bg-white p-3 rounded-2xl border border-slate-200 text-xs font-black text-slate-700 shadow-sm text-center">
                      {type}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {cameraActive && (
            <motion.div 
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-black flex flex-col"
            >
              <div className="relative flex-1 overflow-hidden">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={stopCamera}
                  className="absolute top-8 right-8 p-3 bg-white/20 text-white rounded-full backdrop-blur-xl border border-white/30 hover:bg-white/30 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="bg-slate-900 p-10 flex justify-center items-center">
                <button 
                  onClick={captureImage}
                  className="w-24 h-24 bg-white rounded-full border-8 border-slate-700 flex items-center justify-center active:scale-90 transition-all shadow-2xl shadow-white/10"
                >
                  <div className="w-16 h-16 bg-white rounded-full border-4 border-slate-900" />
                </button>
              </div>
            </motion.div>
          )}

          {image && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col gap-6"
            >
              <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl bg-slate-200 aspect-square border-4 border-white">
                <img src={image} alt="Captured cloud" className="w-full h-full object-cover" />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-md flex flex-col items-center justify-center text-white gap-6">
                    <div className="relative">
                      <RefreshCcw className="w-16 h-16 animate-spin opacity-20" />
                      <Cloud className="w-8 h-8 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
                    </div>
                    <p className="font-black text-xl tracking-tight">{t.analyzing}</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-5 bg-red-50 border-2 border-red-100 text-red-700 rounded-3xl text-sm font-bold flex items-center gap-3">
                  <div className="bg-red-100 p-2 rounded-full">
                    <X className="w-4 h-4" />
                  </div>
                  {error}
                </div>
              )}

              {analysis && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 bg-blue-50 px-2 py-1 rounded-md border border-blue-100">{t.resultTitle}</span>
                      <button onClick={reset} className="text-xs font-black text-slate-400 hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                        <RefreshCcw className="w-3.5 h-3.5" /> {t.reObserve}
                      </button>
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tight">
                      {lang === 'zh' ? analysis.genus : analysis.genusEn}
                      {lang === 'zh' && <span className="block text-sm text-slate-400 mt-1 font-bold uppercase tracking-widest">{analysis.genusEn}</span>}
                    </h2>
                    {(analysis.species || analysis.speciesEn) && (
                      <p className="text-blue-600 font-black italic text-lg">
                        {t.speciesLabel} {lang === 'zh' ? analysis.species : analysis.speciesEn}
                        {lang === 'zh' && analysis.speciesEn && <span className="text-xs ml-2 opacity-60">({analysis.speciesEn})</span>}
                      </p>
                    )}
                    {analysis.weatherAlert && (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mt-3 p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-center gap-3"
                      >
                        <div className="bg-amber-400 p-2 rounded-xl shadow-sm">
                          <Wind className="w-5 h-5 text-white" />
                        </div>
                        <p className="text-amber-900 font-black text-sm">{analysis.weatherAlert}</p>
                      </motion.div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-5 bg-white rounded-[2rem] border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center gap-2 text-blue-600">
                        <div className="p-1.5 bg-blue-50 rounded-lg">
                          <CloudSun className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider">{t.weatherPrediction}</span>
                      </div>
                      <p className="text-sm font-bold leading-snug text-slate-800">{analysis.weatherPrediction}</p>
                    </div>
                    <div className="p-5 bg-white rounded-[2rem] border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center gap-2 text-amber-600">
                        <div className="p-1.5 bg-amber-50 rounded-lg">
                          <Info className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider">{t.funFact}</span>
                      </div>
                      <p className="text-sm font-bold leading-snug text-slate-800">{analysis.funFact}</p>
                    </div>
                  </div>

                  <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2rem] text-white shadow-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wind className="w-5 h-5 text-blue-200" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{t.altitudeJudgment}</span>
                      </div>
                      <span className="text-[10px] font-black bg-white/20 px-2 py-1 rounded-full backdrop-blur-sm">
                        {analysis.altitudeLayer === 'Low' ? t.lowLayer : 
                         analysis.altitudeLayer === 'Middle' ? t.middleLayer : 
                         analysis.altitudeLayer === 'High' ? t.highLayer : t.verticalCloud}
                      </span>
                    </div>
                    <p className="text-2xl font-black tracking-tight">{analysis.estimatedAltitudeRange}</p>
                  </div>

                  <div className="p-8 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm space-y-4">
                    <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase tracking-widest text-xs">
                      <Wind className="w-5 h-5 text-blue-500" />
                      {t.descriptionTitle}
                    </h3>
                    <p className="text-slate-700 leading-relaxed font-bold">
                      {analysis.description}
                    </p>
                  </div>
                </motion.div>
              )}

              {!isAnalyzing && !analysis && (
                <button 
                  onClick={() => handleAnalyze(image)}
                  className="w-full p-5 bg-[#003366] text-white rounded-3xl font-black text-lg shadow-xl shadow-blue-900/20 active:scale-95 transition-all"
                >
                  {t.reAnalyze}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* History Drawer */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-slate-900/70 z-[70] backdrop-blur-md"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-slate-50 z-[80] shadow-2xl flex flex-col rounded-l-[3rem] overflow-hidden"
            >
              <div className="p-8 border-b border-slate-200 bg-white flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight">{t.historyTitle}</h2>
                  <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-7 h-7 text-slate-400" />
                  </button>
                </div>
                
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {['All', 'Low', 'Middle', 'High', 'Vertical'].map((layer) => (
                    <button
                      key={layer}
                      onClick={() => setAltitudeFilter(layer)}
                      className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                        altitudeFilter === layer 
                        ? 'bg-[#003366] text-white shadow-md' 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {layer === 'All' ? t.filterAll : 
                       layer === 'Low' ? t.filterLow : 
                       layer === 'Middle' ? t.filterMiddle : 
                       layer === 'High' ? t.filterHigh : t.filterVertical}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {history.filter(item => altitudeFilter === 'All' || item.analysis.altitudeLayer === altitudeFilter).length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-6">
                    <div className="p-8 bg-slate-100 rounded-full">
                      <Cloud className="w-20 h-20 opacity-20" />
                    </div>
                    <p className="font-black text-lg text-slate-400">{t.noRecords}</p>
                  </div>
                ) : (
                  history
                    .filter(item => altitudeFilter === 'All' || item.analysis.altitudeLayer === altitudeFilter)
                    .map((item) => (
                    <motion.div 
                      key={item.id} 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-white rounded-[2rem] overflow-hidden border border-slate-200 shadow-sm flex gap-4 p-4 transition-all cursor-pointer hover:shadow-md"
                      onClick={() => {
                        setImage(item.image);
                        setAnalysis(item.analysis);
                        setShowHistory(false);
                      }}
                    >
                      <img src={item.image} className="w-24 h-24 object-cover rounded-2xl shadow-inner" alt="" />
                      <div className="flex-1 py-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <h4 className="font-black text-slate-900 text-lg leading-tight">
                              {lang === 'zh' ? item.analysis.genus : item.analysis.genusEn}
                            </h4>
                            <div className="flex gap-1">
                              {item.analysis.weatherAlert && (
                                <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" title={item.analysis.weatherAlert} />
                              )}
                              <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                                {item.analysis.altitudeLayer}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 font-bold line-clamp-2 mt-1.5 leading-relaxed">{item.analysis.description}</p>
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
              {history.length > 0 && (
                <div className="p-6 bg-white border-t border-slate-200">
                  {!showClearConfirm ? (
                    <button 
                      onClick={() => setShowClearConfirm(true)}
                      className="w-full p-4 text-red-600 font-black text-sm hover:bg-red-50 rounded-2xl transition-colors uppercase tracking-widest"
                    >
                      {t.clearHistory}
                    </button>
                  ) : (
                    <div className="flex gap-3">
                      <button 
                        onClick={clearHistory}
                        className="flex-1 p-4 bg-red-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest"
                      >
                        {t.confirmClear}
                      </button>
                      <button 
                        onClick={() => setShowClearConfirm(false)}
                        className="flex-1 p-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hidden Canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
