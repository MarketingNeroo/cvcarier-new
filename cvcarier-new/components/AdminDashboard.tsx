
import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

interface Props {
  onExit: () => void;
}

interface User {
  id: string;
  name: string;
  email: string;
  score: number;
  status: string;
  date: string;
  phone?: string;
  summary?: string;
  location?: string;
  sector?: string;
  skills?: string;
}

interface Company {
  id: string;
  name: string;
  sector: string;
  needs: string;
  location: string;
}

interface Reference {
  id: string;
  name: string;
  logo_url?: string;
  created_at?: string;
}

const AdminDashboard: React.FC<Props> = ({ onExit }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'companies' | 'reports' | 'settings' | 'references'>('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [references, setReferences] = useState<Reference[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isAddingCompany, setIsAddingCompany] = useState(false);
  const [isAddingReference, setIsAddingReference] = useState(false);
  const [viewingUserDetails, setViewingUserDetails] = useState<User | null>(null);

  // Fetch initial data
  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (userError) throw userError;
      
      const formattedUsers = userData.map(u => ({
        id: u.id,
        name: u.full_name,
        email: u.email,
        score: u.score,
        status: u.status,
        date: new Date(u.created_at).toLocaleDateString(),
        phone: u.phone,
        summary: u.cv_data?.summary || '',
        location: u.location,
        sector: u.sector,
        skills: u.cv_data?.skills?.tools || ''
      }));
      setUsers(formattedUsers);

      const { data: compData, error: compError } = await supabase.from('companies').select('*');
      if (compError) throw compError;
      setCompanies(compData || []);

      const { data: refData, error: refError } = await supabase.from('references').select('*').order('created_at', { ascending: false });
      if (!refError) {
        setReferences(refData || []);
      }

    } catch (err) {
      console.error("Veri çekme hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Adayı silmek istediğinize emin misiniz?')) {
      const { error } = await supabase.from('profiles').delete().eq('id', userId);
      if (!error) setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  const handleUpdateUserStatus = async (userId: string, newStatus: string) => {
    const { error } = await supabase.from('profiles').update({ status: newStatus }).eq('id', userId);
    if (!error) setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
  };

  const handleAddCompany = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newComp = {
      name: formData.get('name') as string,
      sector: formData.get('sector') as string,
      needs: formData.get('needs') as string,
      location: formData.get('location') as string,
    };
    const { data, error } = await supabase.from('companies').insert([newComp]).select();
    if (!error && data) {
      setCompanies(prev => [...prev, data[0]]);
      setIsAddingCompany(false);
    }
  };

  const handleAddReference = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const ref = {
      name: formData.get('name') as string,
      logo_url: formData.get('logo_url') as string,
    };
    const { data, error } = await supabase.from('references').insert([ref]).select();
    if (!error && data) {
      setReferences(prev => [data[0], ...prev]);
      setIsAddingReference(false);
    } else {
      alert("Hata: " + error.message);
    }
  };

  const handleDeleteReference = async (id: string) => {
    if (window.confirm('Referansı silmek istiyor musunuz?')) {
      const { error } = await supabase.from('references').delete().eq('id', id);
      if (!error) setReferences(prev => prev.filter(r => r.id !== id));
    }
  };

  if (!isSupabaseConfigured) return <div className="p-20 text-center font-black">Supabase Bağlantısı Yapılandırılmadı.</div>;
  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white font-black animate-pulse">SİSTEM YÜKLENİYOR...</div>;

  const stats = [
    { label: 'TOPLAM ADAY', value: users.length.toString(), icon: '👤', color: 'orange', trend: '+12.4%' },
    { label: 'AKTİF HAVUZ', value: `${users.filter(u => u.status === 'Havuzda').length}`, icon: '⚡', color: 'red', trend: 'DİNAMİK' },
    { label: 'ŞİRKET AĞI', value: companies.length.toString(), icon: '🏢', color: 'slate', trend: 'STABİL' },
    { label: 'YERLEŞTİRME', value: users.filter(u => u.status === 'Yerleşti').length.toString(), icon: '🎯', color: 'red', trend: '+5%' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-80 bg-slate-900 text-white p-10 flex flex-col gap-10 fixed h-full z-20 shadow-2xl">
         <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-500 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">CV</div>
            <div className="flex flex-col text-left">
               <span className="text-sm font-black uppercase tracking-tighter leading-none">CVCARIER</span>
               <span className="text-[8px] font-black tracking-[0.4em] text-orange-500 mt-1">ADMİN PANELİ V4</span>
            </div>
         </div>

         <nav className="flex-1 flex flex-col gap-3">
            <NavItem active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="GENEL BAKIŞ" icon="📊" />
            <NavItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} label="ADAY YÖNETİMİ" icon="👥" />
            <NavItem active={activeTab === 'companies'} onClick={() => setActiveTab('companies')} label="ŞİRKET AĞI" icon="🏢" />
            <NavItem active={activeTab === 'references'} onClick={() => setActiveTab('references')} label="REFERANSLAR" icon="🔗" />
            <NavItem active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} label="EŞLEŞTİRME" icon="🚀" />
         </nav>

         <button onClick={onExit} className="mt-auto py-5 bg-red-600 rounded-[24px] font-black text-[10px] uppercase tracking-widest hover:bg-red-700 transition-all border-b-4 border-red-800 shadow-xl">GÜVENLİ ÇIKIŞ</button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-80 p-12 relative min-h-screen">
         <header className="flex justify-between items-start mb-16">
            <div className="text-left">
               <h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                  {activeTab === 'overview' && 'SİSTEM ANALİTİĞİ'}
                  {activeTab === 'users' && 'ADAY HAVUZU'}
                  {activeTab === 'companies' && 'ŞİRKET VERİTABANI'}
                  {activeTab === 'references' && 'REFERANS YÖNETİMİ'}
                  {activeTab === 'reports' && 'STRATEJİK EŞLEŞTİRME'}
               </h1>
               <div className="flex items-center gap-2 mt-4">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-600"></span>
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">SİSTEM DURUMU: NOMİNAL</span>
               </div>
            </div>
            {activeTab === 'companies' && (
              <button onClick={() => setIsAddingCompany(true)} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl hover:bg-orange-600 transition-all">+ YENİ FİRMA</button>
            )}
            {activeTab === 'references' && (
              <button onClick={() => setIsAddingReference(true)} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl hover:bg-orange-600 transition-all">+ YENİ REFERANS</button>
            )}
         </header>

         {/* Overview Tab - PREMIUM UI */}
         {activeTab === 'overview' && (
            <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {stats.map((s, i) => (
                    <div key={i} className="bg-white p-10 rounded-[48px] shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col gap-6 relative overflow-hidden text-left hover:shadow-2xl transition-all group">
                       <div className="flex justify-between items-center">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl bg-slate-50 group-hover:bg-slate-900 group-hover:text-white transition-all`}>{s.icon}</div>
                          <span className={`text-[10px] font-black px-3 py-1 rounded-full ${s.trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'}`}>{s.trend}</span>
                       </div>
                       <div>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{s.label}</span>
                          <div className="text-5xl font-black text-slate-900 tracking-tighter mt-1">{s.value}</div>
                       </div>
                    </div>
                  ))}
               </div>

               <div className="grid lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-slate-900 p-12 rounded-[64px] shadow-3xl text-left relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                     <h3 className="text-2xl font-black uppercase text-white tracking-tighter mb-10">Dinamik Havuz Doluluk Analizi</h3>
                     <div className="relative h-20 w-full bg-white/5 rounded-[24px] overflow-hidden border border-white/10 p-4">
                        <div 
                          className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-red-600 rounded-xl transition-all duration-1000 shadow-[0_0_40px_rgba(255,0,0,0.3)]" 
                          style={{ width: `${(users.filter(u => u.status === 'Havuzda').length / 1000) * 100}%` }}
                        ></div>
                     </div>
                     <div className="flex justify-between mt-6 px-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KAPASİTE: 1.000 ADAY</span>
                        <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">AKTİF: {users.filter(u => u.status === 'Havuzda').length} ADAY</span>
                     </div>
                  </div>

                  <div className="bg-white p-12 rounded-[64px] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center group">
                     <div className="w-24 h-24 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mb-6 shadow-xl group-hover:scale-110 transition-transform">⚙️</div>
                     <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">AI ANALİZ MOTORU</span>
                     <span className="text-2xl font-black uppercase text-slate-900">AKTİF & ELİT</span>
                  </div>
               </div>
            </div>
         )}

         {/* Users Tab */}
         {activeTab === 'users' && (
            <div className="bg-white rounded-[56px] shadow-sm border border-slate-100 overflow-hidden">
               <table className="w-full text-left">
                  <thead>
                     <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <th className="px-12 py-8">ADAY</th>
                        <th className="px-12 py-8">AI SKORU</th>
                        <th className="px-12 py-8">SİSTEM DURUMU</th>
                        <th className="px-12 py-8 text-right">EYLEMLER</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                     {users.map(user => (
                       <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-12 py-8">
                             <div className="font-black text-slate-900 uppercase text-sm tracking-tight">{user.name}</div>
                             <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{user.email}</div>
                          </td>
                          <td className="px-12 py-8">
                             <div className="flex items-center gap-3">
                               <div className="w-12 h-2 bg-slate-100 rounded-full overflow-hidden">
                                 <div className={`h-full ${user.score > 70 ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]'}`} style={{width: `${user.score}%`}}></div>
                               </div>
                               <span className="text-[11px] font-black text-slate-900">%{user.score}</span>
                             </div>
                          </td>
                          <td className="px-12 py-8">
                             <select 
                               value={user.status} 
                               onChange={(e) => handleUpdateUserStatus(user.id, e.target.value)}
                               className="text-[9px] font-black uppercase bg-white border border-slate-200 rounded-xl px-4 py-2 outline-none cursor-pointer hover:border-slate-400 transition-colors"
                             >
                                <option value="Havuzda">HAVUZDA</option>
                                <option value="Beklemede">BEKLEMEDE</option>
                                <option value="Yerleşti">YERLEŞTİ</option>
                             </select>
                          </td>
                          <td className="px-12 py-8 text-right">
                             <div className="flex justify-end gap-3">
                                <button onClick={() => setViewingUserDetails(user)} className="p-3 bg-white text-slate-400 rounded-2xl hover:text-slate-900 border border-slate-100 transition-all" title="İncele">📄</button>
                                <button onClick={() => handleDeleteUser(user.id)} className="p-3 bg-white text-slate-400 rounded-2xl hover:text-red-600 border border-slate-100 transition-all" title="Sil">🗑️</button>
                             </div>
                          </td>
                       </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         )}

         {/* References Tab - Improved with Logos */}
         {activeTab === 'references' && (
            <div className="bg-white rounded-[56px] shadow-sm border border-slate-100 overflow-hidden text-left">
               <div className="p-10 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tighter">REFERANS KÜTÜPHANESİ</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">ANLIK LANDING PAGE SENKRONİZASYONU</p>
                  </div>
               </div>
               <table className="w-full">
                  <thead>
                     <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <th className="px-12 py-8 w-20">LOGO</th>
                        <th className="px-12 py-8">KURUM İSMİ</th>
                        <th className="px-12 py-8 text-right">EYLEMLER</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                     {references.length === 0 ? (
                       <tr><td colSpan={3} className="px-12 py-20 text-center font-bold text-slate-400 uppercase italic">Veri bulunamadı.</td></tr>
                     ) : (
                       references.map((ref) => (
                         <tr key={ref.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-12 py-8">
                             <div className="w-12 h-12 rounded-xl bg-slate-50 p-2 flex items-center justify-center border border-slate-100">
                                <img src={ref.logo_url} className="max-h-full max-w-full object-contain" alt="Logo" onError={(e) => (e.target as any).src = 'https://ui-avatars.com/api/?name=?'}/>
                             </div>
                           </td>
                           <td className="px-12 py-8 font-black text-slate-900 uppercase text-sm tracking-tight">{ref.name}</td>
                           <td className="px-12 py-8 text-right">
                              <button onClick={() => handleDeleteReference(ref.id)} className="p-3 bg-white text-slate-400 rounded-2xl hover:text-red-600 border border-slate-100 transition-all">🗑️ Sil</button>
                           </td>
                         </tr>
                       ))
                     )}
                  </tbody>
               </table>
            </div>
         )}
      </main>

      {/* Modals */}
      {isAddingReference && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white w-full max-w-lg rounded-[56px] p-16 shadow-3xl relative text-left animate-in zoom-in-95 duration-300">
              <button onClick={() => setIsAddingReference(false)} className="absolute top-10 right-10 text-slate-400 hover:text-red-600 font-black text-xl transition-colors">✕</button>
              <h3 className="text-3xl font-black uppercase tracking-tighter mb-10">YENİ REFERANS EKLE</h3>
              <form onSubmit={handleAddReference} className="space-y-6">
                 <AdminField label="Firma İsmi" name="name" required placeholder="Örn: Trendyol" />
                 <AdminField label="Logo URL (PNG/SVG)" name="logo_url" required placeholder="https://domain.com/logo.png" />
                 <div className="p-6 bg-orange-50 rounded-3xl border border-orange-100">
                    <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest leading-relaxed">
                       ℹ️ LOGO URL'Sİ ŞEFFAF ARKA PLANLI OLMALIDIR. SİSTEM OTOMATİK OLARAK TASARIMA UYARLAR.
                    </p>
                 </div>
                 <button type="submit" className="w-full py-6 bg-slate-900 text-white rounded-[24px] font-black text-[11px] uppercase tracking-widest hover:bg-orange-600 transition-all shadow-2xl">REFERANSI SİSTEME İŞLE</button>
              </form>
           </div>
        </div>
      )}

      {/* Viewing details modal */}
      {viewingUserDetails && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white w-full max-w-2xl rounded-[56px] p-16 shadow-3xl relative text-left overflow-y-auto max-h-[90vh]">
              <button onClick={() => setViewingUserDetails(null)} className="absolute top-10 right-10 text-slate-400 hover:text-red-600 font-black text-xl">✕</button>
              <div className="flex items-center gap-6 mb-10">
                 <div className="w-20 h-20 bg-slate-900 rounded-[28px] flex items-center justify-center text-3xl">👤</div>
                 <div>
                    <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{viewingUserDetails.name}</h3>
                    <div className="flex items-center gap-3">
                       <span className="text-xs font-black text-orange-600 uppercase tracking-widest">{viewingUserDetails.sector}</span>
                       <span className="w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{viewingUserDetails.location}</span>
                    </div>
                 </div>
              </div>
              <div className="bg-slate-50 p-10 rounded-[40px] space-y-8">
                 <div className="grid grid-cols-2 gap-8">
                    <div><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">İLETİŞİM</span><div className="font-bold text-sm">{viewingUserDetails.email} / {viewingUserDetails.phone}</div></div>
                    <div><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">AI PUANI</span><div className="font-bold text-sm text-red-600">%{viewingUserDetails.score}</div></div>
                 </div>
                 <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">ÖZET</span>
                    <p className="text-sm font-medium text-slate-600 leading-relaxed italic">"{viewingUserDetails.summary || 'Özet bilgi bulunmuyor.'}"</p>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const NavItem = ({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: string }) => (
  <button onClick={onClick} className={`flex items-center gap-4 px-8 py-5 rounded-[24px] font-black text-[10px] uppercase tracking-widest border-2 transition-all ${active ? 'bg-white text-slate-900 shadow-2xl border-white scale-105' : 'text-slate-500 hover:text-white hover:bg-white/5 border-transparent'}`}>
    <span className="text-xl">{icon}</span> {label}
  </button>
);

const AdminField = ({ label, name, defaultValue = "", type = "text", required = false, placeholder = "" }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    <input 
      type={type} 
      name={name} 
      defaultValue={defaultValue} 
      required={required}
      placeholder={placeholder}
      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-orange-500 focus:bg-white transition-all shadow-sm" 
    />
  </div>
);

export default AdminDashboard;
