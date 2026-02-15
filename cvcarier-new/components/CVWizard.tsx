
import React, { useState, useRef, useEffect } from 'react';
import { Language, CVData } from '../types';
import { TRANSLATIONS } from '../constants';
import CVPreview from './CVPreview';
import EmailCampaignGenerator from './EmailCampaignGenerator';
import { analyzeCV } from '../services/geminiService';
import { supabase } from '../services/supabaseClient';

interface Props {
  onExit: () => void;
  initialLang: Language;
}

const CVWizard: React.FC<Props> = ({ onExit, initialLang }) => {
  const [step, setStep] = useState(0);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<'cv' | 'marketing'>('cv');
  
  const [data, setData] = useState<CVData>({
    language: initialLang,
    purpose: '',
    isPaid: false,
    personal: { fullName: '', birthDate: '', phone: '', email: '', address: '', linkedin: '', driverLicense: { has: false, type: '' }, militaryStatus: '' },
    summary: '',
    education: [],
    experience: [],
    skills: { languages: [], tools: '', certifications: [] },
    other: { projects: [], hobbies: '' },
    account: { username: '', password: '', kvkk: false }
  });

  const t = TRANSLATIONS[data.language as Language || initialLang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('cv_data, is_paid')
          .eq('id', user.id)
          .single();

        if (!error && profile) {
          const existingData = profile.cv_data as CVData;
          setData({ 
            ...existingData, 
            isPaid: profile.is_paid || false,
            language: existingData.language || initialLang 
          });
        }
      }
    };
    fetchUserAndProfile();
  }, [initialLang]);

  const steps = [
    { title: t.wizard.langQ, key: 'lang' },
    { title: t.wizard.purposeQ, key: 'purpose' },
    { title: t.wizard.personalQ, key: 'personal' },
    { title: t.wizard.summaryQ, key: 'summary' },
    { title: t.wizard.eduQ, key: 'education' },
    { title: t.wizard.expQ, key: 'experience' },
    { title: t.wizard.skillsQ, key: 'skills' },
    { title: t.wizard.otherQ, key: 'other' }
  ];

  const totalSteps = steps.length;
  const progress = Math.round(((step + 1) / totalSteps) * 100);

  const handleOpenPayment = async () => {
    setIsSaving(true);
    try {
      if (!userId) throw new Error("Oturum hatası.");

      // Önce verileri kaydet
      const { error: upsertError } = await supabase.from('profiles').upsert({
        id: userId,
        email: data.personal.email,
        full_name: data.personal.fullName,
        phone: data.personal.phone,
        cv_data: data,
      }, { onConflict: 'id' });
      
      if (upsertError) throw upsertError;

      // Zaten ödeme yapmışsa modalı gösterme
      if (data.isPaid) {
        setIsPreviewing(true);
      } else {
        setShowPaymentModal(true);
      }
    } catch (err: any) {
      alert(err.message || "Hata oluştu.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRedirectToShopier = async () => {
    if (userId) {
      await supabase.from('profiles').update({ is_paid: true }).eq('id', userId);
    }
    setData(prev => ({ ...prev, isPaid: true }));
    window.open("https://www.shopier.com/SilentSouls/44274729", "_blank");
    setIsRedirecting(true);
    setTimeout(() => {
      setIsRedirecting(false);
      setShowPaymentModal(false);
      setIsPreviewing(true);
    }, 2000);
  };

  const handleAddItem = (category: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    if (category === 'education') setData(p => ({ ...p, education: [...p.education, { id, school: '', department: '', startYear: '', endYear: '' }] }));
    if (category === 'experience') setData(p => ({ ...p, experience: [...p.experience, { id, company: '', position: '', years: '', description: '' }] }));
    if (category === 'projects') setData(p => ({ ...p, other: { ...p.other, projects: [...p.other.projects, { id, name: '', details: '', investorSupport: false }] } }));
    if (category === 'languages') setData(p => ({ ...p, skills: { ...p.skills, languages: [...p.skills.languages, { id, name: '', level: 'Orta' }] } }));
    if (category === 'certs') setData(p => ({ ...p, skills: { ...p.skills, certifications: [...p.skills.certifications, { id, name: '', org: '', year: '' }] } }));
  };

  const handleRemoveItem = (id: string, category: string) => {
    if (category === 'education') setData(p => ({ ...p, education: p.education.filter(x => x.id !== id) }));
    if (category === 'experience') setData(p => ({ ...p, experience: p.experience.filter(x => x.id !== id) }));
    if (category === 'projects') setData(p => ({ ...p, other: { ...p.other, projects: p.other.projects.filter(x => x.id !== id) } }));
    if (category === 'languages') setData(p => ({ ...p, skills: { ...p.skills, languages: p.skills.languages.filter(x => x.id !== id) } }));
    if (category === 'certs') setData(p => ({ ...p, skills: { ...p.skills, certifications: p.skills.certifications.filter(x => x.id !== id) } }));
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setData(p => ({ ...p, personal: { ...p.personal, photo: reader.result as string } }));
      reader.readAsDataURL(file);
    }
  };

  if (isPreviewing) {
    return <CVPreview data={data} onBack={() => setIsPreviewing(false)} onExitHome={onExit} />;
  }

  const renderStep = () => {
    switch (step) {
      case 0: return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-8">{t.wizard.langQ}</h2>
          <div className="grid grid-cols-2 gap-4">
            {[Language.TR, Language.EN].map(l => (
              <button key={l} onClick={() => { setData({ ...data, language: l }); setStep(1); }} className={`py-12 rounded-[32px] border-2 font-black text-xl transition-all ${data.language === l ? 'border-orange-600 bg-orange-50 text-orange-600 shadow-xl' : 'border-slate-200 bg-white hover:border-slate-400'}`}>
                {l === Language.TR ? 'TÜRKÇE' : 'ENGLISH'}
              </button>
            ))}
          </div>
        </div>
      );
      case 1: return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-8">{t.wizard.purposeQ}</h2>
          <div className="space-y-4">
            {(['job', 'intern', 'volunteer'] as const).map(p => (
              <button key={p} onClick={() => { setData({ ...data, purpose: p }); setStep(2); }} className={`w-full py-6 px-10 rounded-[24px] border-2 font-black text-left transition-all flex justify-between items-center ${data.purpose === p ? 'border-red-600 bg-red-50 text-red-600 shadow-lg' : 'border-slate-200 bg-white hover:border-slate-400'}`}>
                <span>{t.wizard.purposes[p]}</span>
                {data.purpose === p && <div className="w-4 h-4 bg-red-600 rounded-full"></div>}
              </button>
            ))}
          </div>
        </div>
      );
      case 2: return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-black uppercase tracking-tighter text-left mb-4">{t.wizard.personalQ}</h2>
          <div className="flex flex-col items-center gap-4 mb-4 text-center">
             <div onClick={() => fileInputRef.current?.click()} className="w-32 h-32 rounded-full bg-slate-100 border-4 border-white shadow-xl overflow-hidden cursor-pointer hover:scale-105 transition-all flex items-center justify-center text-center p-4 ring-2 ring-slate-200">
                {data.personal.photo ? <img src={data.personal.photo} className="w-full h-full object-cover" /> : <span className="text-[10px] font-black uppercase text-slate-400">{t.wizard.photoBtn}</span>}
             </div>
             <input type="file" ref={fileInputRef} onChange={handlePhoto} className="hidden" accept="image/*" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
             <Field label="AD SOYAD" value={data.personal.fullName} onChange={v => setData({...data, personal: {...data.personal, fullName: v}})} />
             <Field label="DOĞUM TARİHİ" value={data.personal.birthDate} onChange={v => setData({...data, personal: {...data.personal, birthDate: v}})} type="date" />
             <Field label="GSM NO" value={data.personal.phone} onChange={v => setData({...data, personal: {...data.personal, phone: v}})} />
             <Field label="E-POSTA" value={data.personal.email} onChange={v => setData({...data, personal: {...data.personal, email: v}})} />
             <Field label="ADRES" value={data.personal.address} onChange={v => setData({...data, personal: {...data.personal, address: v}})} />
             <Field label="LINKEDIN PROFILI" value={data.personal.linkedin} onChange={v => setData({...data, personal: {...data.personal, linkedin: v}})} />
             <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ASKERLİK DURUMU</label>
                <select value={data.personal.militaryStatus} onChange={e => setData({...data, personal: {...data.personal, militaryStatus: e.target.value as any}})} className="w-full bg-white border-2 border-slate-300 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-inner">
                  <option value="">Seçiniz</option>
                  <option value="done">Yaptım</option>
                  <option value="deferred">Tecilli</option>
                </select>
             </div>
             <div className="flex items-center gap-3 px-1 pt-4">
                <input type="checkbox" checked={data.personal.driverLicense.has} onChange={e => setData({...data, personal: {...data.personal, driverLicense: {...data.personal.driverLicense, has: e.target.checked}}})} className="w-5 h-5 accent-orange-600" />
                <label className="text-xs font-black uppercase text-slate-600">EHLİYETİM VAR</label>
                {data.personal.driverLicense.has && <input placeholder="Sınıf (B, A2...)" value={data.personal.driverLicense.type} onChange={e => setData({...data, personal: {...data.personal, driverLicense: {...data.personal.driverLicense, type: e.target.value}}})} className="flex-1 bg-white border-2 border-slate-200 rounded-xl px-4 py-2 text-xs font-bold" />}
             </div>
          </div>
        </div>
      );
      case 3: return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
           <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">{t.wizard.summaryQ}</h2>
           <div className="space-y-2">
             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">PROFESYONEL ÖZET / KARİYER HEDEFİ</label>
             <textarea value={data.summary} onChange={e => setData({...data, summary: e.target.value})} className="w-full h-64 bg-white border-2 border-slate-300 rounded-[32px] p-8 text-base font-medium outline-none focus:border-orange-500 transition-all resize-none shadow-md" placeholder="Kariyer hedeflerinizi ve profesyonel özetinizi buraya yazın..." />
           </div>
        </div>
      );
      case 4: return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">{t.wizard.eduQ}</h2>
          <button onClick={() => handleAddItem('education')} className="w-full py-4 bg-orange-100 text-orange-700 rounded-2xl font-black text-[10px] uppercase tracking-widest border-2 border-orange-200 hover:bg-orange-200 transition-colors">{t.wizard.add} EĞİTİM EKLE</button>
          {data.education.map((edu, idx) => (
            <div key={edu.id} className="p-8 bg-white rounded-[48px] space-y-6 border-2 border-slate-200 relative shadow-sm text-left animate-in zoom-in-95 duration-300">
               <button onClick={() => handleRemoveItem(edu.id, 'education')} className="absolute top-6 right-8 text-red-600 font-black text-sm p-2 hover:bg-red-50 rounded-full transition-colors">✕</button>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="OKUL / ÜNİVERSİTE" value={edu.school} onChange={v => { const l = [...data.education]; l[idx].school = v; setData({...data, education: l}); }} />
                  <Field label="BÖLÜM" value={edu.department} onChange={v => { const l = [...data.education]; l[idx].department = v; setData({...data, education: l}); }} />
                  <Field label="BAŞLANGIÇ YILI" value={edu.startYear} onChange={v => { const l = [...data.education]; l[idx].startYear = v; setData({...data, education: l}); }} />
                  <Field label="BİTİŞ YILI" value={edu.endYear} onChange={v => { const l = [...data.education]; l[idx].endYear = v; setData({...data, education: l}); }} />
               </div>
            </div>
          ))}
        </div>
      );
      case 5: return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">{t.wizard.expQ}</h2>
          <button onClick={() => handleAddItem('experience')} className="w-full py-4 bg-red-100 text-red-700 rounded-2xl font-black text-[10px] uppercase tracking-widest border-2 border-red-200 hover:bg-red-200 transition-colors">{t.wizard.add} DENEYİM EKLE</button>
          {data.experience.map((exp, idx) => (
            <div key={exp.id} className="p-8 bg-white rounded-[48px] space-y-6 border-2 border-slate-200 relative shadow-sm text-left animate-in zoom-in-95 duration-300">
               <button onClick={() => handleRemoveItem(exp.id, 'experience')} className="absolute top-6 right-8 text-red-600 font-black text-sm p-2 hover:bg-red-50 rounded-full transition-colors">✕</button>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="ŞİRKET / KURUM" value={exp.company} onChange={v => { const l = [...data.experience]; l[idx].company = v; setData({...data, experience: l}); }} />
                  <Field label="POZİSYON" value={exp.position} onChange={v => { const l = [...data.experience]; l[idx].position = v; setData({...data, experience: l}); }} />
                  <Field label="ÇALIŞMA SÜRESİ" value={exp.years} onChange={v => { const l = [...data.experience]; l[idx].years = v; setData({...data, experience: l}); }} placeholder="Örn: 2021 - Günümüz" />
               </div>
               <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">SORUMLULUKLAR / BAŞARILAR</label>
                  <textarea value={exp.description} onChange={e => { const l = [...data.experience]; l[idx].description = e.target.value; setData({...data, experience: l}); }} className="w-full h-32 bg-white border-2 border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-inner resize-none" />
               </div>
            </div>
          ))}
        </div>
      );
      case 6: return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">{t.wizard.skillsQ}</h2>
          <div className="space-y-4">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">YABANCI DİLLER</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.skills.languages.map((lang, idx) => (
                  <div key={lang.id} className="flex gap-2 items-center bg-white p-4 rounded-2xl border-2 border-slate-100 shadow-sm animate-in fade-in">
                    <input value={lang.name} onChange={e => { const l = [...data.skills.languages]; l[idx].name = e.target.value; setData({...data, skills: {...data.skills, languages: l}}); }} className="flex-1 bg-transparent font-bold text-sm outline-none" placeholder="Dil İsmi" />
                    <select value={lang.level} onChange={e => { const l = [...data.skills.languages]; l[idx].level = e.target.value; setData({...data, skills: {...data.skills, languages: l}}); }} className="bg-slate-50 rounded-lg text-[10px] font-black px-2 py-1 outline-none border border-slate-200">
                      <option value="Başlangıç">Başlangıç</option>
                      <option value="Orta">Orta</option>
                      <option value="İleri">İleri</option>
                      <option value="Anadil">Anadil</option>
                    </select>
                    <button onClick={() => handleRemoveItem(lang.id, 'languages')} className="text-red-500 font-bold ml-2 p-1 hover:bg-red-50 rounded-md transition-colors">✕</button>
                  </div>
                ))}
             </div>
             <button onClick={() => handleAddItem('languages')} className="w-full py-3 bg-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-200 transition-colors border border-dashed border-slate-300">YENİ DİL EKLE</button>
          </div>

          <Field label="ARAÇLAR / TEKNOLOJİLER / YAZILIMLAR" value={data.skills.tools} onChange={v => setData({...data, skills: {...data.skills, tools: v}})} placeholder="Örn: React, Photoshop, SQL, MS Office, SAP..." />

          <div className="space-y-4">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SERTİFİKALAR VE EĞİTİMLER</h4>
             {data.skills.certifications.map((cert, idx) => (
               <div key={cert.id} className="p-6 bg-white rounded-3xl border-2 border-slate-100 relative grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm animate-in zoom-in-95 duration-300">
                  <button onClick={() => handleRemoveItem(cert.id, 'certs')} className="absolute -top-2 -right-2 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-black text-xs shadow-lg hover:bg-red-700 transition-colors">✕</button>
                  <Field label="SERTİFİKA ADI" value={cert.name} onChange={v => { const l = [...data.skills.certifications]; l[idx].name = v; setData({...data, skills: {...data.skills, certifications: l}}); }} />
                  <Field label="KURUM" value={cert.org} onChange={v => { const l = [...data.skills.certifications]; l[idx].org = v; setData({...data, skills: {...data.skills, certifications: l}}); }} />
                  <Field label="YIL" value={cert.year} onChange={v => { const l = [...data.skills.certifications]; l[idx].year = v; setData({...data, skills: {...data.skills, certifications: l}}); }} />
               </div>
             ))}
             <button onClick={() => handleAddItem('certs')} className="w-full py-3 bg-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-200 transition-colors border border-dashed border-slate-300">YENİ SERTİFİKA EKLE</button>
          </div>
        </div>
      );
      case 7: return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
           <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">{t.wizard.otherQ}</h2>
           <div className="space-y-4">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">PROJELER</h4>
             {data.other.projects.map((proj, idx) => (
               <div key={proj.id} className="p-8 bg-white rounded-[40px] border-2 border-slate-200 space-y-5 text-left relative shadow-sm animate-in zoom-in-95 duration-300">
                  <button onClick={() => handleRemoveItem(proj.id, 'projects')} className="absolute top-6 right-8 text-red-600 font-black p-2 hover:bg-red-50 rounded-full transition-colors">✕</button>
                  <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                     <div className="flex-1 w-full">
                       <Field label="PROJE ADI" value={proj.name} onChange={v => { const l = [...data.other.projects]; l[idx].name = v; setData({...data, other: {...data.other, projects: l}}); }} />
                     </div>
                     <div className="flex items-center gap-2 pt-6">
                        <input type="checkbox" id={`investor-${proj.id}`} checked={proj.investorSupport} onChange={e => { const l = [...data.other.projects]; l[idx].investorSupport = e.target.checked; setData({...data, other: {...data.other, projects: l}}); }} className="w-5 h-5 accent-orange-600 cursor-pointer" />
                        <label htmlFor={`investor-${proj.id}`} className="text-[10px] font-black uppercase text-slate-500 cursor-pointer select-none">YATIRIMCI DESTEĞİ İSTİYORUM</label>
                     </div>
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">PROJE DETAYLARI</label>
                     <textarea value={proj.details} onChange={e => { const l = [...data.other.projects]; l[idx].details = e.target.value; setData({...data, other: {...data.other, projects: l}}); }} className="w-full h-32 bg-white border-2 border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-inner resize-none" />
                  </div>
               </div>
             ))}
             <button onClick={() => handleAddItem('projects')} className="w-full py-4 bg-orange-100 text-orange-700 rounded-2xl font-black text-[10px] uppercase tracking-widest border-2 border-orange-200 hover:bg-orange-200 transition-colors border-dashed">{t.wizard.add} YENİ PROJE EKLE</button>
           </div>
           
           <div className="space-y-1.5 pt-8 border-t border-slate-200">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">İLGİ ALANLARI & HOBİLER</label>
              <textarea value={data.other.hobbies} onChange={e => setData({...data, other: {...data.other, hobbies: e.target.value}})} className="w-full h-32 bg-white border-2 border-slate-300 rounded-[32px] p-8 text-base font-medium outline-none focus:border-orange-500 transition-all resize-none shadow-md" placeholder="Spor, sanat, kitaplar, gönüllülük faaliyetleri..." />
           </div>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-16 px-6 relative">
      <div className="fixed top-8 left-8 z-[60] flex gap-4 no-print">
        <button onClick={onExit} className="bg-white border-2 border-slate-200 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-slate-50 transition-all">← ÇIKIŞ YAP</button>
        <button onClick={() => setActiveModule('cv')} className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all ${activeModule === 'cv' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900 border-2 border-slate-200'}`}>CV MODÜLÜ</button>
        <button onClick={() => setActiveModule('marketing')} className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all ${activeModule === 'marketing' ? 'bg-orange-600 text-white' : 'bg-white text-slate-900 border-2 border-slate-200'}`}>✨ AI PAZARLAMA</button>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
           <div className="bg-white w-full max-w-lg rounded-[48px] p-10 md:p-14 shadow-3xl relative border-4 border-slate-50 text-center space-y-8">
              {isRedirecting ? (
                <div className="py-20 animate-pulse text-2xl font-black uppercase">YÖNLENDİRİLDİNİZ...</div>
              ) : (
                <>
                  <button onClick={() => setShowPaymentModal(false)} className="absolute top-8 right-10 text-slate-400 hover:text-red-600 transition-colors">✕</button>
                  <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto text-3xl">💳</div>
                  <h3 className="text-3xl font-black uppercase tracking-tighter">GÜVENLİ ÖDEME VE AKTİVASYON</h3>
                  <div className="space-y-4">
                    <p className="text-slate-600 text-sm font-bold">Kampanya ve CV dağıtımı için Shopier üzerinden güvenli ödeme adımına geçin. Ödeme bağlantısı yeni sekmede açılacaktır.</p>
                    <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex flex-col items-center gap-2">
                      <span className="text-[18px]">🔒</span>
                      <p className="text-[10px] font-black text-green-700 uppercase tracking-widest leading-relaxed">
                        TÜM İŞLEMLERİNİZ 256-BİT SSL SERTİFİKASI VE SHOPIER GÜVENCESİYLE KORUNMAKTADIR.
                      </p>
                    </div>
                  </div>
                  <button onClick={handleRedirectToShopier} className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase hover:bg-orange-600 transition-all shadow-2xl">GÜVENLİ ÖDEME SAYFASINA GİT</button>
                </>
              )}
           </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-10">
        {activeModule === 'cv' ? (
          <>
            <div className="bg-white rounded-[44px] p-12 shadow-2xl border-2 border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden group">
               <div className="flex flex-col text-left">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">SİSTEM İLERLEMESİ</span>
                  <span className="text-6xl font-black text-slate-900 tracking-tighter transition-all group-hover:text-orange-600">{progress}%</span>
               </div>
               <div className="flex-1 w-full max-sm:hidden">
                  <div className="h-4 w-full bg-slate-100 rounded-full border border-slate-200 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-red-600 to-orange-500 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                  </div>
               </div>
            </div>

            <div className="bg-white rounded-[52px] p-10 md:p-16 shadow-3xl border-2 border-slate-200 min-h-[500px] flex flex-col justify-between text-center relative overflow-hidden">
               <div className="animate-in fade-in duration-500">{renderStep()}</div>
               <div className="flex flex-wrap gap-4 mt-16 pt-10 border-t-2 border-slate-100">
                  {step > 0 && (
                    <button onClick={() => setStep(s => s - 1)} className="px-10 py-5 bg-slate-100 rounded-3xl font-black text-xs uppercase text-slate-600 hover:bg-slate-200 transition-all">
                      GERİ
                    </button>
                  )}
                  
                  {step >= 2 && (
                    <button onClick={() => setIsPreviewing(true)} className="px-10 py-5 bg-white border-2 border-slate-900 text-slate-900 rounded-3xl font-black text-xs uppercase hover:bg-slate-900 hover:text-white transition-all">
                      ÖN İZLEME
                    </button>
                  )}

                  <button 
                    onClick={() => step === totalSteps - 1 ? handleOpenPayment() : setStep(s => s + 1)} 
                    disabled={isSaving} 
                    className="flex-1 py-5 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase hover:bg-orange-600 transition-all disabled:opacity-50"
                  >
                    {isSaving ? 'İŞLENİYOR...' : (step === totalSteps - 1 ? (data.isPaid ? 'ÖNİZLEME' : t.wizard.finish) : t.wizard.next)}
                  </button>
               </div>
            </div>
          </>
        ) : (
          <EmailCampaignGenerator lang={data.language as Language || Language.TR} cvData={data} />
        )}
      </div>
    </div>
  );
};

const Field = ({ label, value, onChange, type = "text", placeholder = "" }: { label: string, value: string, onChange: (v: string) => void, type?: string, placeholder?: string }) => (
  <div className="space-y-2 text-left w-full group">
    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-orange-600">{label}</label>
    <input 
      type={type} 
      value={value} 
      placeholder={placeholder} 
      onChange={e => onChange(e.target.value)} 
      className="w-full bg-white border-2 border-slate-300 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-orange-500 focus:bg-slate-50 transition-all shadow-inner placeholder:text-slate-300" 
    />
  </div>
);

export default CVWizard;
