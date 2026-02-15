
import React, { useState } from 'react';
import { Language, CVData, Campaign } from '../types';
import { generateMarketingCampaign, generateCampaignImage } from '../services/geminiService';

interface Props {
  lang: Language;
  cvData: CVData;
}

const EmailCampaignGenerator: React.FC<Props> = ({ lang, cvData }) => {
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('Professional');
  const [isLoading, setIsLoading] = useState(false);
  const [currentCampaign, setCurrentCampaign] = useState<Campaign | null>(null);
  const [history, setHistory] = useState<Campaign[]>([]);

  const tones = [
    { id: 'Professional', tr: 'Profesyonel', en: 'Professional', icon: '👔' },
    { id: 'Creative', tr: 'Yaratıcı', en: 'Creative', icon: '🎨' },
    { id: 'Urgent', tr: 'Acil / Dikkat Çekici', en: 'Urgent / Bold', icon: '⚡' },
    { id: 'Friendly', tr: 'Samimi', en: 'Friendly', icon: '🤝' }
  ];

  const handleGenerate = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim()) return;
    
    setIsLoading(true);
    setCurrentCampaign(null);
    
    try {
      const data = await generateMarketingCampaign(finalPrompt, lang, tone, cvData);
      const imageUrl = await generateCampaignImage(data.imagePrompt);
      
      const newCampaign: Campaign = {
        id: Math.random().toString(36).substr(2, 9),
        subject: data.subject,
        body: data.body,
        imageUrl: imageUrl || undefined,
        tone: tone,
        createdAt: new Date().toLocaleTimeString()
      };

      setCurrentCampaign(newCampaign);
      setHistory(prev => [newCampaign, ...prev].slice(0, 5));
    } catch (error) {
      console.error(error);
      alert(lang === Language.TR ? "Hata oluştu." : "Error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-10 text-left animate-in fade-in duration-700">
      {/* Search & Configuration */}
      <div className="bg-slate-900 p-8 md:p-12 rounded-[48px] shadow-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="relative z-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="bg-orange-600 text-white px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">PERSONAL BRANDING AI</span>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">PAZARLAMA MERKEZİ</h2>
            </div>
            
            <div className="flex flex-wrap gap-2">
               {tones.map(t => (
                 <button 
                  key={t.id} 
                  onClick={() => setTone(t.id)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${tone === t.id ? 'bg-white text-slate-900 border-white' : 'bg-white/5 text-slate-500 border-white/5 hover:border-white/10'}`}
                 >
                   {t.icon} {lang === Language.TR ? t.tr : t.en}
                 </button>
               ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
             <input 
               type="text" 
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               placeholder={lang === Language.TR ? "Kampanya hedefini buraya yazın..." : "Type your campaign goal..."}
               className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-orange-500 transition-all placeholder:text-slate-700"
             />
             <button 
               onClick={() => handleGenerate()}
               disabled={isLoading}
               className="bg-orange-600 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white hover:text-orange-600 transition-all shadow-xl disabled:opacity-50"
             >
               {isLoading ? '...' : (lang === Language.TR ? 'ÜRET' : 'GENERATE')}
             </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        {/* Main Preview Area */}
        <div className="space-y-6">
          {currentCampaign ? (
            <div className="bg-white rounded-[44px] border-2 border-slate-100 shadow-3xl overflow-hidden animate-in slide-in-from-bottom-8 duration-700">
               <div className="bg-slate-50 px-8 py-5 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">LIVE CAMPAIGN PREVIEW</span>
                  <div className="flex gap-2">
                     <button onClick={() => { navigator.clipboard.writeText(currentCampaign.subject); alert('Subject Copied!'); }} className="text-[9px] font-black text-orange-600 uppercase hover:underline">COPY SUBJECT</button>
                     <button onClick={() => { navigator.clipboard.writeText(currentCampaign.body); alert('Body Copied!'); }} className="text-[9px] font-black text-orange-600 uppercase hover:underline">COPY BODY</button>
                  </div>
               </div>
               
               <div className="p-8 space-y-8">
                  <div className="space-y-2">
                     <h3 className="text-xl font-black text-slate-900 tracking-tight">{currentCampaign.subject}</h3>
                     <div className="h-0.5 w-12 bg-orange-600"></div>
                  </div>

                  {currentCampaign.imageUrl && (
                    <div className="rounded-[32px] overflow-hidden border-4 border-slate-50 shadow-xl aspect-video bg-slate-100">
                      <img src={currentCampaign.imageUrl} className="w-full h-full object-cover" alt="Banner" />
                    </div>
                  )}

                  <div className="text-slate-600 font-medium leading-relaxed text-sm whitespace-pre-wrap">
                    {currentCampaign.body}
                  </div>
               </div>
               
               <div className="p-8 bg-slate-900 flex flex-col md:flex-row gap-4 justify-between items-center">
                  <div className="text-left">
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">DİJİTAL DAĞITIM</span>
                     <span className="text-xs font-black text-white uppercase tracking-tight">4.450 FİRMAYA GÖNDERİLMEYE HAZIR</span>
                  </div>
                  <button className="w-full md:w-auto px-10 py-4 bg-orange-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white hover:text-orange-600 transition-all">HEMEN BAŞLAT</button>
               </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-[44px] border-2 border-dashed border-slate-200 h-[500px] flex items-center justify-center">
               <div className="text-center space-y-4">
                  <div className="text-4xl">🪄</div>
                  <p className="text-sm font-black text-slate-300 uppercase tracking-widest">Henüz bir kampanya üretilmedi</p>
               </div>
            </div>
          )}
        </div>

        {/* Sidebar: History & Quick Prompts */}
        <div className="space-y-6">
           <div className="bg-white p-8 rounded-[40px] border-2 border-slate-100 shadow-sm">
              <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-6 border-b border-slate-100 pb-4">GEÇMİŞ KAMPANYALAR</h4>
              <div className="space-y-4">
                 {history.length > 0 ? history.map(h => (
                   <button 
                    key={h.id} 
                    onClick={() => setCurrentCampaign(h)}
                    className="w-full text-left p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-orange-200 transition-all group"
                   >
                     <div className="text-[9px] font-black text-slate-400 mb-1 flex justify-between">
                        <span>{h.tone.toUpperCase()}</span>
                        <span>{h.createdAt}</span>
                     </div>
                     <div className="text-[11px] font-bold text-slate-900 uppercase tracking-tight truncate group-hover:text-orange-600">{h.subject}</div>
                   </button>
                 )) : (
                   <div className="text-[10px] font-bold text-slate-300 uppercase text-center py-10">Kayıt yok</div>
                 )}
              </div>
           </div>

           <div className="bg-slate-900 p-8 rounded-[40px] text-white">
              <h4 className="text-[10px] font-black uppercase tracking-widest mb-6 opacity-40">DİNAMİK ÖNERİLER</h4>
              <div className="space-y-2">
                 {[
                   { label: 'İK Direktörlerini Etkile', p: 'Üst düzey İK direktörlerine yönelik mülakat alma odaklı kampanya.' },
                   { label: 'Startup Kurucusu Ol', p: 'Yatırımcılara hitap eden vizyoner bir proje tanıtımı.' },
                   { label: 'Global Fırsatlar', p: 'Yurt dışı merkezli firmalara yönelik İngilizce ağırlıklı profil sunumu.' }
                 ].map((op, i) => (
                   <button 
                    key={i} 
                    onClick={() => { setPrompt(op.p); handleGenerate(op.p); }}
                    className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors group"
                   >
                     <div className="text-[11px] font-black text-orange-500 uppercase tracking-tight group-hover:text-white transition-colors">{op.label}</div>
                   </button>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default EmailCampaignGenerator;
