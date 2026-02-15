
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Language, ChatMessage } from './types';
import { TRANSLATIONS, TESTIMONIALS, BRANDS, FOOTER_MODAL_CONTENT } from './constants';
import { getHRResponse } from './services/geminiService';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import CVWizard from './components/CVWizard';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(Language.TR);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [session, setSession] = useState<any>(null);
  
  // Auth States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [authData, setAuthData] = useState({ 
    fullName: '', 
    email: '', 
    password: '', 
    confirmPassword: '' 
  });
  const [authError, setAuthError] = useState<string | null>(null);

  // Contact States
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactData, setContactData] = useState({ name: '', email: '', phone: '', message: '' });

  // Info Modal States
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoCategory, setInfoCategory] = useState<keyof typeof FOOTER_MODAL_CONTENT[Language.TR] | null>(null);

  const t = useMemo(() => TRANSLATIONS[lang], [lang]);
  const footerContent = useMemo(() => FOOTER_MODAL_CONTENT[lang], [lang]);
  const testimonials = useMemo(() => TESTIMONIALS[lang], [lang]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) setShowWizard(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) setShowWizard(true);
      else setShowWizard(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setChat([{ role: 'model', text: t.ai.greeting }]);
  }, [lang, t.ai.greeting]);

  useEffect(() => {
    if (chat.length > 1) {
      chatEndRef.current?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest'
      });
    }
  }, [chat.length]);

  const handleChat = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg = input;
    setChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getHRResponse(userMsg, lang);
      setChat(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      console.error(error);
      setChat(prev => [...prev, { role: 'model', text: lang === Language.TR ? 'Bağlantı hatası.' : 'Connection error.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsTyping(true);
    
    try {
      if (authMode === 'signup') {
        if (authData.password !== authData.confirmPassword) {
          throw new Error(lang === Language.TR ? 'Şifreler eşleşmiyor.' : 'Passwords do not match.');
        }

        const { data, error } = await supabase.auth.signUp({
          email: authData.email,
          password: authData.password,
          options: { data: { full_name: authData.fullName } }
        });

        if (error) throw error;
        
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: authData.email,
            full_name: authData.fullName,
            status: 'Beklemede'
          });
        }
        alert(lang === Language.TR ? 'Kayıt başarılı! Lütfen giriş yapın.' : 'Signup successful! Please login.');
        setAuthMode('login');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authData.email,
          password: authData.password,
        });
        if (error) throw error;
        setShowAuthModal(false);
        setShowWizard(true);
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setIsTyping(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsContactLoading(true);
    
    try {
      const { error } = await supabase.from('contact_messages').insert([
        { 
          name: contactData.name, 
          email: contactData.email, 
          phone: contactData.phone, 
          message: contactData.message 
        }
      ]);

      if (error) throw error;

      setContactSuccess(true);
      setTimeout(() => {
        setShowContactModal(false);
        setContactSuccess(false);
        setContactData({ name: '', email: '', phone: '', message: '' });
      }, 2500);
    } catch (err: any) {
      alert(lang === Language.TR ? "Mesaj gönderilemedi: " + err.message : "Failed to send message: " + err.message);
    } finally {
      setIsContactLoading(false);
    }
  };

  const openInfoModal = (category: keyof typeof FOOTER_MODAL_CONTENT[Language.TR]) => {
    setInfoCategory(category);
    setShowInfoModal(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setShowWizard(false);
  };

  if (showWizard) {
    return <CVWizard onExit={handleLogout} initialLang={lang} />;
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-orange-500/10 relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed top-0 right-0 w-[60vw] h-[60vw] bg-orange-500/[0.03] rounded-full blur-[180px] -z-10 translate-x-1/3 -translate-y-1/3"></div>
      <div className="fixed bottom-0 left-0 w-[50vw] h-[50vw] bg-red-600/[0.03] rounded-full blur-[150px] -z-10 -translate-x-1/3 translate-y-1/3"></div>

      {/* Info Modal */}
      {showInfoModal && infoCategory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-2xl rounded-[48px] p-10 md:p-14 shadow-3xl relative border-4 border-slate-50 animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh] scrollbar-hide text-left">
              <button onClick={() => setShowInfoModal(false)} className="absolute top-8 right-10 text-slate-400 hover:text-red-600 font-black text-xl transition-colors">✕</button>
              <div className="mb-10">
                <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center mb-6 text-2xl font-black shadow-2xl">
                  {infoCategory === 'privacy' ? '🛡️' : infoCategory === 'corporate' ? '🏛️' : infoCategory === 'ethics' ? '⚖️' : infoCategory === 'legal' ? '📜' : infoCategory === 'firmList' ? '🏢' : '📊'}
                </div>
                <h3 className="text-3xl font-black uppercase tracking-tighter leading-none">{footerContent[infoCategory].title}</h3>
              </div>
              <div className="space-y-6">
                <p className="text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                  {footerContent[infoCategory].text}
                </p>
                {infoCategory === 'firmList' && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-6 border-t border-slate-100">
                    {BRANDS.map((brand, i) => (
                      <div key={i} className="bg-slate-50 p-3 rounded-xl flex items-center justify-center border border-slate-100 h-16 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all">
                        <img src={brand.logo} alt={brand.name} className="max-h-full max-w-full object-contain" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => setShowInfoModal(false)} className="w-full mt-10 py-5 bg-slate-900 text-white rounded-3xl font-black text-[11px] uppercase tracking-widest hover:bg-orange-600 transition-all shadow-2xl">
                {lang === Language.TR ? 'ANLADIM' : 'CLOSE'}
              </button>
           </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-lg rounded-[48px] p-10 md:p-14 shadow-[0_32px_128px_rgba(0,0,0,0.4)] relative border-4 border-slate-50 animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh] scrollbar-hide">
              <button onClick={() => setShowAuthModal(false)} className="absolute top-8 right-10 text-slate-400 hover:text-red-600 font-black text-xl transition-colors">✕</button>
              
              <div className="text-center mb-8">
                 <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl font-black shadow-2xl">
                    {authMode === 'signup' ? '✨' : '🔑'}
                 </div>
                 <h3 className="text-3xl font-black uppercase tracking-tighter mb-2 leading-none">
                    {authMode === 'signup' ? (lang === Language.TR ? 'KAYIT OL' : 'SIGN UP') : (lang === Language.TR ? 'GİRİŞ YAP' : 'LOGIN')}
                 </h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">CVCARIER Portal Erişimi</p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-5">
                 {authError && <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-red-100 text-center">{authError}</div>}
                 {authMode === 'signup' && (
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">İsim Soyisim</label>
                       <input required type="text" value={authData.fullName} onChange={e => setAuthData({...authData, fullName: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 focus:bg-white transition-all shadow-sm" />
                    </div>
                 )}
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-posta Adresi</label>
                    <input required type="email" value={authData.email} onChange={e => setAuthData({...authData, email: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 focus:bg-white transition-all shadow-sm" />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Şifre</label>
                       <input required type="password" value={authData.password} onChange={e => setAuthData({...authData, password: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 focus:bg-white transition-all shadow-sm" />
                    </div>
                    {authMode === 'signup' && (
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Şifre Tekrar</label>
                        <input required type="password" value={authData.confirmPassword} onChange={e => setAuthData({...authData, confirmPassword: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 focus:bg-white transition-all shadow-sm" />
                      </div>
                    )}
                 </div>
                 <button type="submit" disabled={isTyping} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-[11px] uppercase tracking-widest hover:bg-orange-600 transition-all shadow-2xl mt-4 disabled:opacity-50">
                    {isTyping ? 'İŞLENİYOR...' : (authMode === 'signup' ? 'HESAP OLUŞTUR VE ANALİZE BAŞLA' : 'SİSTEME GÜVENLİ GİRİŞ YAP')}
                 </button>
                 <div className="pt-6 border-t border-slate-100 text-center">
                    <button type="button" onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')} className="text-[10px] font-black text-slate-400 hover:text-orange-600 uppercase tracking-widest transition-colors">
                      {authMode === 'signup' ? (lang === Language.TR ? 'Zaten bir hesabınız var mı? Giriş yapın' : 'Already have an account? Login') : (lang === Language.TR ? 'Henüz hesabınız yok mu? Ücretsiz kayıt olun' : 'Register free')}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-lg rounded-[48px] p-10 md:p-14 shadow-3xl relative border-4 border-slate-50 animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh] scrollbar-hide text-left">
              <button onClick={() => setShowContactModal(false)} className="absolute top-8 right-10 text-slate-400 hover:text-red-600 font-black text-xl transition-colors">✕</button>
              
              {contactSuccess ? (
                <div className="py-20 text-center animate-in fade-in duration-500">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">✓</div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900">{t.footer.contactSuccess}</h3>
                </div>
              ) : (
                <>
                  <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-orange-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl font-black shadow-2xl">📧</div>
                    <h3 className="text-3xl font-black uppercase tracking-tighter leading-none">{t.footer.contactTitle}</h3>
                  </div>
                  <form onSubmit={handleContactSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.form.name}</label>
                      <input required type="text" value={contactData.name} onChange={e => setContactData({...contactData, name: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.form.email}</label>
                      <input required type="email" value={contactData.email} onChange={e => setContactData({...contactData, email: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.form.phone}</label>
                      <input required type="text" value={contactData.phone} onChange={e => setContactData({...contactData, phone: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{lang === Language.TR ? 'MESAJ' : 'MESSAGE'}</label>
                      <textarea required value={contactData.message} onChange={e => setContactData({...contactData, message: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-3.5 text-sm font-bold outline-none focus:border-orange-500 transition-all shadow-sm h-32 resize-none" />
                    </div>
                    <button type="submit" disabled={isContactLoading} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-[11px] uppercase tracking-widest hover:bg-orange-600 transition-all shadow-2xl mt-4 disabled:opacity-50">
                      {isContactLoading ? (lang === Language.TR ? 'GÖNDERİLİYOR...' : 'SENDING...') : t.footer.contactSubmit}
                    </button>
                  </form>
                </>
              )}
           </div>
        </div>
      )}

      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-2xl border-b border-slate-100 px-6 md:px-12 py-3.5 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
          <div className="w-11 h-11 bg-slate-900 rounded-xl flex items-center justify-center font-bold text-white shadow-xl">CV</div>
          <div className="flex flex-col text-left">
            <span className="text-[15px] font-black tracking-tighter uppercase leading-none">CVCARIER</span>
            <span className="text-[10px] font-bold text-orange-600 tracking-[0.3em] uppercase">{t.nav.elite}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-8">
          <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="px-6 py-2.5 bg-white border-2 border-slate-100 text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">{t.nav.login}</button>
          <button onClick={() => setLang(lang === Language.TR ? Language.EN : Language.TR)} className="text-[11px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-[0.2em]">{t.nav.lang}</button>
        </div>
      </nav>

      {/* Hero */}
      <header className="pt-32 pb-16 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="mb-8">
          <div className="inline-block px-10 py-2.5 bg-slate-900 rounded-[20px] shadow-2xl">
            <span className="text-[11px] md:text-sm font-black uppercase tracking-[0.25em] text-white/90">{t.hero.trustMessage}</span>
          </div>
        </div>
        <div className="space-y-6 max-w-4xl">
          <div className="inline-flex items-center gap-3 px-5 py-2 bg-red-50 border border-red-100 rounded-full">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
            </span>
            <span className="text-[11px] font-black text-red-600 uppercase tracking-[0.2em]">{t.hero.urgency}</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tighter uppercase text-slate-900">
            {t.hero.titleStart}
            <div className="block w-full h-20 md:h-28 my-4 bg-orange-600 rounded-3xl relative overflow-hidden shadow-2xl">
               <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-500"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white text-4xl md:text-6xl font-black italic tracking-tighter uppercase drop-shadow-lg">{t.hero.titleHighlight}</span>
               </div>
            </div>
            {t.hero.titleEnd}
          </h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed pb-4">{t.hero.subtitle}</p>
          <div className="bg-slate-100 p-4 rounded-2xl inline-block mb-8 border border-slate-200">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{t.hero.referralNote}</span>
          </div>
          <br/>
          <button onClick={() => { setAuthMode('signup'); setShowAuthModal(true); }} className="px-16 py-6 bg-slate-900 text-white rounded-[32px] font-black text-lg uppercase tracking-widest hover:bg-red-600 transition-all shadow-2xl hover:scale-105 active:scale-95">{t.nav.cta}</button>
        </div>
      </header>

      {/* Why Us Section */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black uppercase tracking-tighter">{t.whyUs.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {t.whyUs.items.map((item, i) => (
              <div key={i} className="bg-white p-12 rounded-[48px] border-2 border-transparent hover:border-orange-500 transition-all duration-500 group shadow-sm">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl shadow-inner flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform">
                  {i === 0 ? '📊' : i === 1 ? '🎨' : '⚡'}
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-4">{item.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed text-sm text-left">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 px-6 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,140,0,0.05),transparent)]"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black uppercase tracking-tighter">{t.howItWorks.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-16 relative">
            <div className="hidden md:block absolute top-10 left-0 w-full h-0.5 bg-white/10 -z-10"></div>
            {t.howItWorks.steps.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-orange-600 rounded-[32px] flex items-center justify-center text-2xl font-black shadow-[0_0_40px_rgba(255,140,0,0.3)] mb-4">{i + 1}</div>
                <h3 className="text-xl font-black uppercase tracking-tight">{step.title}</h3>
                <p className="text-slate-400 font-medium text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Panel Section */}
      <section className="py-24 px-6 bg-white">
         <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-black uppercase tracking-tighter mb-4">DİJİTAL DİREKTÖR İLE TANIŞIN</h2>
               <p className="text-slate-500 font-medium italic">Ağımızdaki 4.450 firmanın kriterlerine göre CV'nizi anında analiz ettirin.</p>
            </div>
            <div className="relative group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-red-600 to-orange-500 rounded-[44px] blur opacity-10 group-hover:opacity-25 transition duration-1000"></div>
              <div className="relative bg-white rounded-[40px] border border-slate-200 overflow-hidden shadow-2xl flex flex-col h-[420px]">
                <div className="px-10 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 bg-red-500/20 rounded-full"></div>
                    <div className="w-3 h-3 bg-orange-500/20 rounded-full"></div>
                    <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.ai.header} POWERED BY GEMINI</span>
                </div>
                <div className="flex-1 overflow-y-auto p-10 space-y-5 scrollbar-hide text-left text-sm font-medium">
                  {chat.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] md:max-w-[70%] p-5 rounded-3xl leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-orange-600 text-white font-bold' : 'bg-slate-100 text-slate-700'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && <div className="text-[11px] font-black text-orange-600 animate-pulse uppercase tracking-widest ml-2">Sistem Analiz Ediyor...</div>}
                  <div ref={chatEndRef} />
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100">
                  <div className="flex gap-4 max-w-4xl mx-auto">
                    <input type="text" value={input} autoComplete="off" onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleChat()} placeholder={t.ai.placeholder} className="flex-1 bg-white border border-slate-200 rounded-2xl px-8 py-4 focus:border-orange-500 text-sm font-bold outline-none shadow-inner" />
                    <button onClick={handleChat} disabled={isTyping} className="w-16 bg-slate-900 text-white rounded-2xl shadow-xl hover:bg-orange-600 transition-all flex items-center justify-center text-xl font-bold">></button>
                  </div>
                </div>
              </div>
            </div>
         </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-5 gap-8">
          <StatCard val={t.stats.companies} label={t.stats.companiesLabel} color="red" />
          <StatCard val={t.stats.sent} label={t.stats.sentLabel} color="orange" />
          <StatCard val={t.stats.rate} label={t.stats.rateLabel} color="slate" />
          <StatCard val={t.stats.sectors} label={t.stats.sectorsLabel} color="red" />
          <StatCard val={t.stats.slots} label={t.stats.slotsLabel} color="orange" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-6 bg-slate-900 text-white border-t border-white/5">
         <div className="max-w-7xl mx-auto flex flex-col items-center space-y-10 text-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white text-slate-900 rounded-lg flex items-center justify-center font-black">CV</div>
              <span className="text-xl font-black tracking-tighter uppercase">CVCARIER</span>
            </div>
            <p className="text-slate-400 text-sm max-w-lg leading-relaxed">{t.footer.desc}</p>
            
            {/* Footer Navigation Bar */}
            <div className="flex flex-wrap justify-center items-center gap-x-2 md:gap-x-0 border border-blue-500/50 p-1 px-4 rounded-sm">
               <button onClick={() => openInfoModal('privacy')} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.privacy}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               <button onClick={() => openInfoModal('corporate')} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.corporate}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               <button onClick={() => openInfoModal('ethics')} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.ethics}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               <button onClick={() => openInfoModal('legal')} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.legal}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               <button onClick={() => openInfoModal('firmList')} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.firmList}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               <button onClick={() => openInfoModal('stats')} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.stats}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               <button onClick={() => setShowContactModal(true)} className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors">{t.footer.contact}</button>
               <div className="w-[1px] h-3 bg-slate-700 hidden md:block"></div>
               
               {/* Instagram Button */}
               <a href="https://instagram.com/cvcarier" target="_blank" rel="noopener noreferrer" className="px-6 py-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-orange-500 transition-colors group">
                 <span>INSTAGRAM</span>
                 <svg className="w-4 h-4 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.332 3.608 1.308.975.975 1.245 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.332 2.633-1.308 3.608-.975.975-2.242 1.245-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.332-3.608-1.308-.975-.975-1.245-2.242-1.308-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.332-2.633 1.308-3.608.975-.975 2.242-1.245 3.608-1.308 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-1.703.077-2.868.347-3.886 1.315-1.018 1.018-1.323 2.183-1.4 3.886-.058 1.28-.072 1.688-.072 4.947s.014 3.667.072 4.947c.077 1.703.347 2.868 1.315 3.886 1.018 1.018 2.183 1.323 3.886 1.4 1.28.058 1.688.072 4.947.072s3.667-.014 4.947-.072c1.703-.077 2.868-.347 3.886-1.315 1.018-1.018 1.323-2.183 1.4-3.886.058-1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.077-1.703-.347-2.868-1.315-3.886-1.018-1.018-2.183-1.323-3.886-1.4-1.28-.058-1.688-.072-4.947-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                 </svg>
               </a>
            </div>

            <span className="text-[9px] text-slate-600 font-black uppercase tracking-[0.8em] pt-10">{t.footer.copyright}</span>
         </div>
      </footer>
    </div>
  );
};

const StatCard = ({ val, label, color }: { val: string, label: string, color: 'red' | 'orange' | 'slate' }) => {
  const colorMap = { red: 'text-red-600', orange: 'text-orange-500', slate: 'text-slate-900' };
  return (
    <div className="bg-white p-8 rounded-[36px] border border-slate-100 shadow-sm flex flex-col items-center text-center hover:scale-105 transition-transform duration-500">
      <span className={`text-4xl font-black tracking-tighter ${colorMap[color]}`}>{val}</span>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight mt-1">{label}</span>
    </div>
  );
};

export default App;
