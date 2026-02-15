
import React from 'react';
import { CVData, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface Props {
  data: CVData;
  onBack: () => void;
  onExitHome: () => void;
}

const CVPreview: React.FC<Props> = ({ data, onBack, onExitHome }) => {
  const t = TRANSLATIONS[data.language as Language || Language.TR];

  const handleDownload = () => {
    if (!data.isPaid) {
      alert("PDF indirme özelliğini kullanmak için ödeme adımına yönlendirilmiş olmanız gerekmektedir.");
      return;
    }
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-200 py-12 px-4 md:px-6 relative">
      <button 
        onClick={onExitHome}
        className="no-print fixed top-8 left-8 z-[60] bg-white border-2 border-slate-200 text-slate-900 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-slate-50 transition-all"
      >
        ← ANA SAYFAYA DÖN
      </button>

      <style>{`
        @page {
          size: A4;
          margin: 0;
        }
        @media print {
          body * { visibility: hidden; }
          #cv-print-area, #cv-print-area * { visibility: visible; }
          #cv-print-area { 
            position: fixed; 
            left: 0; 
            top: 0; 
            width: 210mm;
            height: 297mm;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            z-index: 9999;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="no-print bg-white p-6 rounded-[32px] shadow-xl border-2 border-slate-200 flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-500">
          <button 
            onClick={onBack}
            className="px-8 py-3 bg-slate-100 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 border-2 border-slate-200 transition-all"
          >
            {t.wizard.backToEdit}
          </button>
          <div className="flex flex-col items-center">
             <span className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em]">{t.nav.elite}</span>
             <h2 className="text-sm font-black text-slate-900 uppercase tracking-tighter">{t.wizard.previewTitle}</h2>
          </div>
          <button 
            onClick={handleDownload}
            className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl ${data.isPaid ? 'bg-slate-900 text-white hover:bg-red-600' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
          >
            {data.isPaid ? t.wizard.downloadPDF : '🔒 ÖDEME GEREKLİ'}
          </button>
        </div>

        {/* Improved 2-Column Layout for A4 Output */}
        <div id="cv-print-area" className="bg-white shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700 mx-auto grid grid-cols-[240px_1fr] min-h-[297mm] w-[210mm]">
          
          {/* Sidebar */}
          <div className="bg-slate-900 text-white p-6 space-y-8 flex flex-col h-full">
             {data.personal.photo && (
               <div className="w-full aspect-square rounded-2xl overflow-hidden border-4 border-white/10 shadow-2xl mb-4">
                 <img src={data.personal.photo} className="w-full h-full object-cover" alt="Profile" />
               </div>
             )}

             <div className="space-y-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500 border-b border-white/10 pb-1">İLETİŞİM</h2>
                <div className="space-y-3 text-left">
                   <SidebarItem icon="📧" label="E-POSTA" val={data.personal.email} />
                   <SidebarItem icon="📱" label="GSM NO" val={data.personal.phone} />
                   <SidebarItem icon="📍" label="ADRES" val={data.personal.address} />
                   {data.personal.linkedin && <SidebarItem icon="🔗" label="LINKEDIN" val={data.personal.linkedin} />}
                </div>
             </div>

             <div className="space-y-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500 border-b border-white/10 pb-1">KİŞİSEL</h2>
                <div className="space-y-3 text-left">
                   <SidebarItem icon="🎂" label="DOĞUM" val={data.personal.birthDate} />
                   {data.personal.militaryStatus && <SidebarItem icon="🪖" label="ASKERLİK" val={t.wizard.military[data.personal.militaryStatus as 'done' | 'deferred']} />}
                   {data.personal.driverLicense.has && <SidebarItem icon="🚗" label="EHLİYET" val={data.personal.driverLicense.type || 'Var'} />}
                </div>
             </div>

             <div className="space-y-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500 border-b border-white/10 pb-1">DİLLER</h2>
                <div className="space-y-2.5">
                   {data.skills.languages.map(lang => (
                     <div key={lang.id} className="flex flex-col gap-1 text-left">
                        <span className="text-[9px] font-black uppercase">{lang.name}</span>
                        <div className="flex gap-1">
                          {[1,2,3,4].map(i => (
                            <div key={i} className={`h-1 flex-1 rounded-full ${i <= (lang.level === 'Başlangıç' ? 1 : lang.level === 'Orta' ? 2 : lang.level === 'İleri' ? 3 : 4) ? 'bg-orange-500' : 'bg-white/10'}`}></div>
                          ))}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          {/* Main Content Area */}
          <div className="p-10 space-y-10 flex flex-col h-full overflow-hidden text-left">
             <div className="space-y-1 border-b-2 border-slate-900 pb-6">
                <h1 className="text-4xl font-black tracking-tighter uppercase leading-none text-slate-900">{data.personal.fullName}</h1>
                <p className="text-orange-600 font-black text-xs uppercase tracking-widest italic">
                  {data.purpose === 'job' ? 'PROFESYONEL ADAY' : data.purpose === 'intern' ? 'STAYER ADAYI' : 'GÖNÜLLÜ'}
                </p>
             </div>

             {data.summary && (
               <section className="space-y-3">
                  <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">PROFİL ÖZETİ</h2>
                  <p className="text-slate-600 font-medium leading-relaxed text-sm italic border-l-4 border-slate-100 pl-4">{data.summary}</p>
               </section>
             )}

             {data.experience.length > 0 && (
               <section className="space-y-5">
                  <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">İŞ DENEYİMİ</h2>
                  <div className="space-y-6">
                    {data.experience.map((exp) => (
                      <div key={exp.id} className="grid grid-cols-[100px_1fr] gap-4">
                        <div className="text-[9px] font-black text-orange-600 uppercase tracking-widest">{exp.years}</div>
                        <div className="space-y-1">
                           <h3 className="text-base font-black text-slate-900 uppercase tracking-tight leading-none">{exp.position}</h3>
                           <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{exp.company}</div>
                           <p className="text-slate-600 text-xs leading-relaxed font-medium pt-1 whitespace-pre-wrap">{exp.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
               </section>
             )}

             {data.education.length > 0 && (
               <section className="space-y-5">
                  <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">EĞİTİM</h2>
                  <div className="space-y-4">
                    {data.education.map((edu) => (
                      <div key={edu.id} className="grid grid-cols-[100px_1fr] gap-4">
                        <div className="text-[9px] font-black text-orange-600 uppercase tracking-widest">{edu.startYear} - {edu.endYear}</div>
                        <div>
                           <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight leading-none">{edu.school}</h3>
                           <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight mt-0.5">{edu.department}</div>
                        </div>
                      </div>
                    ))}
                  </div>
               </section>
             )}

             <div className="grid grid-cols-2 gap-8">
                <section className="space-y-3">
                  <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">TEKNİK YETKİNLİKLER</h2>
                  <p className="text-[10px] font-bold text-slate-600 leading-relaxed uppercase">{data.skills.tools}</p>
                </section>

                {data.skills.certifications.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">SERTİFİKALAR</h2>
                    <div className="space-y-1.5">
                      {data.skills.certifications.map(cert => (
                        <div key={cert.id} className="text-[9px] font-bold text-slate-500 uppercase leading-tight">
                          <span className="text-slate-900 font-black">{cert.name}</span> <br/> {cert.org} ({cert.year})
                        </div>
                      ))}
                    </div>
                  </section>
                )}
             </div>

             <div className="mt-auto pt-8 border-t border-slate-100 flex justify-between items-center opacity-30 no-print">
               <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.4em]">CVCARIER DOCUMENT V2.6</span>
               <span className="text-[7px] font-black text-orange-600 uppercase tracking-[0.4em]">ELITE NETWORK VERIFIED</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, val }: { icon: string, label: string, val: string }) => (
  <div className="space-y-0.5">
    <div className="flex items-center gap-1.5">
      <span className="text-xs">{icon}</span>
      <span className="text-[7px] font-black text-white/40 uppercase tracking-widest">{label}</span>
    </div>
    <div className="text-[9px] font-bold text-white/90 break-all pl-4 uppercase leading-tight">{val}</div>
  </div>
);

export default CVPreview;
