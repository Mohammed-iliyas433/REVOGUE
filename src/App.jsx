import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  BarChart3, 
  AlertCircle, 
  TrendingDown, 
  Package, 
  ArrowRight, 
  Target, 
  Bell, 
  ChevronRight,
  Loader2,
  CheckCircle2,
  Instagram,
  Linkedin,
  Facebook,
  Mail,
  Smartphone,
  Leaf,
  Download,
  Plus,
  FileUp,
  Camera,
  Trash2,
  Send,
  Menu,
  X,
  LogOut
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

// --- Typewriter Component ---
function Typewriter({ texts }) {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    if (subIndex === texts[index].length + 1 && !reverse) {
      const timeout = setTimeout(() => setReverse(true), 10000);
      return () => clearTimeout(timeout);
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % texts.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }, reverse ? 30 : 60);

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, texts]);

  useEffect(() => {
    const timeout2 = setTimeout(() => {
      setBlink((prev) => !prev);
    }, 500);
    return () => clearTimeout(timeout2);
  }, [blink]);

  return (
    <span className="font-sans text-[11px] uppercase tracking-[2px] text-[#888]">
      {`${texts[index].substring(0, subIndex)}${blink ? "|" : " "}`}
    </span>
  );
}

// --- Simple Routing / State ---
export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('login'); // login, register, dashboard
  const [isLoading, setIsLoading] = useState(true);
  const [showCriticalAlert, setShowCriticalAlert] = useState(false);

  useEffect(() => {
    fetch('/api/me', { credentials: 'include' })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.user) {
          setUser(data.user);
          setActiveTab('dashboard');
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (isLoading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-white">
      <div className="w-12 h-12 border-t-2 border-zinc-950 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-alabaster text-zinc-950 overflow-x-hidden selection:bg-zinc-950 selection:text-white flex flex-col">
      <div className="flex-1">
        {!user ? (
          <Auth setUser={setUser} activeTab={activeTab} setActiveTab={setActiveTab} />
        ) : (
          <Dashboard user={user} setUser={setUser} />
        )}
      </div>
      <Footer />
    </div>
  );
}

// --- Minimal Footer Component ---
function Footer() {
  return (
    <footer className="w-full bg-[#F5F2EC] border-t-[0.5px] border-[#C8C5BB] py-5 px-8 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-0">
      <div className="flex items-center gap-2">
        <span className="text-[14px] font-serif italic text-zinc-950">ReVogue</span>
      </div>
      
      <div className="flex flex-wrap justify-center gap-6">
        {["Privacy Policy", "Terms of Use", "Data & AI Ethics", "Support"].map((link) => (
          <a
            key={link}
            href="#"
            className="text-[11px] uppercase tracking-[0.08em] text-[#5F5E5A] font-sans hover:text-zinc-950 transition-colors"
          >
            {link}
          </a>
        ))}
      </div>
      
      <div className="text-[11px] text-[#5F5E5A] font-sans">
        © 2026 ReVogue AI. All rights reserved.
      </div>
    </footer>
  );
}

// --- Auth Components ---
function Auth({ setUser, activeTab, setActiveTab }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = activeTab === 'login' ? '/api/login' : '/api/register';
    const body = activeTab === 'login' ? { email, password } : { email, password, name };
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('System authentication failure.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-y-auto">
      <div className="flex-1 min-h-[40vh] lg:min-h-screen bg-[#F5F5F3] flex items-center justify-center p-8 lg:p-12 relative overflow-hidden">
        <div className="absolute top-8 left-8 w-3.5 h-3.5 border-t border-l border-zinc-950/40 z-20" />
        <div className="absolute bottom-8 right-8 w-3.5 h-3.5 border-b border-r border-zinc-950/40 z-20" />
        <motion.div 
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 0.1, scale: 1 }}
          transition={{ duration: 2 }}
          className="absolute inset-0 grayscale pointer-events-none"
        >
           <img 
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=1600" 
            className="w-full h-full object-cover" 
            alt="" 
           />
        </motion.div>
        <div className="relative z-10 w-full max-w-lg text-left">
           <h1 className="text-[15vw] lg:text-[8vw] font-serif italic text-zinc-950 leading-none tracking-tighter mb-6">
             Re<br/>Vogue
           </h1>
           <div className="flex items-center gap-4">
             <div className="w-8 lg:w-12 h-[1px] bg-zinc-950" />
             <p className="text-zinc-500 font-light text-[10px] lg:text-sm uppercase tracking-[0.4em]">Atelier Intelligence</p>
           </div>
        </div>
      </div>

      <div className="w-full lg:w-[600px] flex items-center justify-center p-8 lg:p-12 bg-[#f8f6f2] border-t lg:border-t-0 lg:border-l border-zinc-100">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm py-12 lg:py-0"
        >
          <div className="mb-12 lg:mb-20">
            <span className="text-[9px] tracking-[0.2em] text-zinc-400 uppercase mb-2 block font-sans">RECOVERY TERMINAL</span>
            <h2 className="text-[42px] font-serif font-light mb-3 tracking-tight leading-tight text-zinc-950">
              {activeTab === 'login' ? 'Sign In' : 'Sign Up'}
            </h2>
            <p className="text-zinc-400 font-light text-sm">Access the ReVogue AI Recovery Terminal.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {activeTab === 'register' && (
              <div className="group border-b-[0.5px] border-[#c8c4be] transition-colors">
                <label className="font-sans text-[10px] text-zinc-400 mb-1 block uppercase tracking-[2px]">Full Name</label>
                <input 
                  type="text" 
                  className="w-full py-4 text-2xl font-serif italic focus:outline-none placeholder:text-zinc-300"
                  placeholder="Isabella Ricci"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="group border-b-[0.5px] border-[#c8c4be] transition-colors">
              <label className="font-sans text-[10px] text-zinc-400 mb-1 block uppercase tracking-[2px]">Email Address</label>
              <input 
                type="email" 
                className="w-full py-4 text-2xl font-serif italic focus:outline-none placeholder:text-zinc-300"
                placeholder="executive@atelier.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="group border-b-[0.5px] border-[#c8c4be] transition-colors">
              <label className="font-sans text-[10px] text-zinc-400 mb-1 block uppercase tracking-[2px]">Password</label>
              <input 
                type="password" 
                className="w-full py-4 text-2xl font-serif italic focus:outline-none placeholder:text-zinc-300"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            
            {activeTab === 'register' && (
              <div className="flex items-center gap-3 py-4">
                <input 
                  type="checkbox" 
                  id="terms" 
                  required 
                  className="w-4 h-4 accent-zinc-950 border-zinc-200"
                />
                <label htmlFor="terms" className="tech-mono text-[10px] text-zinc-400 uppercase tracking-widest">
                  I Agree to the <span className="text-zinc-950 underline cursor-pointer">Protocol Terms</span>
                </label>
              </div>
            )}
            
            {error && <p className="text-rose-600 text-[10px] uppercase font-bold tracking-widest">{error}</p>}

            <button className="w-full h-14 bg-zinc-950 text-white flex items-center justify-center text-[11px] uppercase tracking-[0.3em] font-sans hover:bg-zinc-800 transition-all duration-500 shadow-2xl shadow-zinc-200">
              {activeTab === 'login' ? 'ENTER →' : 'ESTABLISH PROFILE →'}
            </button>
            
            <div className="flex justify-center pt-2">
               <p className="text-zinc-400 font-light text-[11px] font-sans">
                 <span className="hover:text-zinc-600 cursor-pointer transition-colors">Forgot password</span> 
                 <span className="mx-2 opacity-30">·</span> 
                 <span className="hover:text-zinc-600 cursor-pointer transition-colors">Request access</span>
               </p>
            </div>
          </form>

          <div className="mt-16 pt-8 border-t border-zinc-50 flex justify-between items-center">
            <button 
              onClick={() => { setActiveTab(activeTab === 'login' ? 'register' : 'login'); setError(''); }}
              className="font-sans text-[10px] text-zinc-400 hover:text-zinc-950 transition-colors uppercase tracking-[2px]"
            >
              {activeTab === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// --- Dashboard Components ---
function Dashboard({ user, setUser }) {
  const [catalogue, setCatalogue] = useState([]);
  const [view, setView] = useState('catalogue'); // 'catalogue' or 'impact'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [dispatchedSkus, setDispatchedSkus] = useState(new Set());
  const [impactData, setImpactData] = useState([]);
  const [hasAlerted, setHasAlerted] = useState(false);
  const [showProtocolAlert, setShowProtocolAlert] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Load persisted impact data
    const saved = localStorage.getItem(`reVogue_impact_${user.email}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setImpactData(parsed);
      setDispatchedSkus(new Set(parsed.map(i => i.sku)));
    }

    fetch('/api/catalogue', { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error("Failed to load inventory");
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          const sortedData = [...data].sort((a, b) => b.risk - a.risk);
          setCatalogue(sortedData);
          
          // Trigger Login Alert for ultra-high risk
          const ultraRisk = sortedData.find(p => p.risk >= 95);
          if (ultraRisk && !hasAlerted) {
             setShowProtocolAlert(true);
             setHasAlerted(true);
          }
        }
      })
      .catch(err => {
        console.error(err);
      });
  }, [user.email]);

  const onDispatch = (sku, result) => {
    setDispatchedSkus(prev => new Set(prev).add(sku));
    const newImpact = { sku, product: selectedProduct.product, timestamp: new Date().toISOString(), ...result };
    const updatedImpact = [...impactData, newImpact];
    setImpactData(updatedImpact);
    localStorage.setItem(`reVogue_impact_${user.email}`, JSON.stringify(updatedImpact));
  };

  const analyseProduct = async (sku) => {
    const product = catalogue.find(p => p.sku === sku);
    if (!product) return;
    
    setSelectedProduct(product);
    setIsAnalysing(true);
    setAnalysisResult(null);
    setAnalysisError(null);
    
    try {
      const res = await fetch(`/api/analyse/${sku}`, { 
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Analysis engine unavailable");
      setAnalysisResult(data);
    } catch (err) {
      console.error('Analysis failed:', err);
      setAnalysisError(err.message);
      setIsAnalysing(false);
    }
  };

    const activeCatalogue = catalogue.filter(p => !dispatchedSkus.has(p.sku));
  const urgentItems = activeCatalogue.filter(p => p.risk > 80).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-6 pt-20 pb-24 relative">
      {/* Sidebar Navigation */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-zinc-950/20 backdrop-blur-sm z-[150]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-sm bg-white z-[200] shadow-2xl p-12 border-l border-zinc-100 flex flex-col"
            >
              <div className="flex justify-between items-center mb-24">
                <div className="flex flex-col">
                  <span className="text-3xl font-serif italic text-zinc-950">ReVogue</span>
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 hover:bg-zinc-50 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

            <nav className="flex flex-col gap-8 flex-1">
                <button
                  onClick={() => { setView('catalogue'); setIsSidebarOpen(false); }}
                  className={`text-left group flex items-center justify-between py-4 border-b border-zinc-50 hover:border-zinc-950 transition-all ${view === 'catalogue' ? 'border-zinc-950' : ''}`}
                >
                  <span className={`text-4xl font-serif italic ${view === 'catalogue' ? 'text-zinc-950' : 'text-zinc-300'}`}>Archives</span>
                  <ChevronRight className={`w-6 h-6 transition-transform group-hover:translate-x-1 ${view === 'catalogue' ? 'text-zinc-950' : 'text-zinc-200'}`} />
                </button>
                <button
                  onClick={() => { setView('impact'); setIsSidebarOpen(false); }}
                  className={`text-left group flex items-center justify-between py-4 border-b border-zinc-50 hover:border-zinc-950 transition-all ${view === 'impact' ? 'border-zinc-950' : ''}`}
                >
                  <span className={`text-4xl font-serif italic ${view === 'impact' ? 'text-zinc-950' : 'text-zinc-300'}`}>The Ledger</span>
                  <ChevronRight className={`w-6 h-6 transition-transform group-hover:translate-x-1 ${view === 'impact' ? 'text-zinc-950' : 'text-zinc-200'}`} />
                </button>
                
                <div className="mt-12 flex items-center gap-4">
                  <a href="#" className="p-3 bg-zinc-50 rounded-xl hover:bg-zinc-950 hover:text-white transition-all duration-500">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="#" className="p-3 bg-zinc-50 rounded-xl hover:bg-zinc-950 hover:text-white transition-all duration-500">
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a href="#" className="p-3 bg-zinc-50 rounded-xl hover:bg-zinc-950 hover:text-white transition-all duration-500">
                    <Facebook className="w-4 h-4" />
                  </a>
                </div>
              </nav>

              <div className="mt-auto pt-12 border-t border-zinc-50">
                <div className="mb-8">
                  <p className="font-sans text-zinc-400 text-[10px] uppercase tracking-[2px] mb-2">Operator</p>
                  <p className="font-serif italic text-xl">{user.name}</p>
                </div>
                <button 
                  onClick={() => fetch('/api/logout', { method: 'POST', credentials: 'include' }).then(() => setUser(null))} 
                  className="w-full font-sans text-zinc-950 border border-zinc-200 px-6 py-4 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all text-[10px] tracking-[2px] uppercase rounded-2xl"
                >
                  Terminate Session
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <header className="flex flex-col justify-between items-start mb-12 border-b border-zinc-100 pb-8 relative">
        <div className="w-full flex justify-between items-center mb-12 lg:mb-16">
           <div className="flex flex-col">
              <span className="text-2xl font-serif italic text-zinc-950">Archives</span>
           </div>
           <div className="flex items-center gap-4 sm:gap-8">
              <button 
                onClick={() => fetch('/api/logout', { method: 'POST', credentials: 'include' }).then(() => setUser(null))} 
                className="font-sans hover:text-rose-600 flex items-center gap-2 text-[10px] uppercase tracking-[2px] transition-colors p-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-3 bg-zinc-950 text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <Menu className="w-5 h-5" />
              </button>
           </div>
        </div>

        <div className="absolute top-12 right-0 opacity-[0.05] pointer-events-none hidden lg:block text-right">
           <span className="text-[120px] font-serif italic tracking-tighter select-none leading-none">ReVogue</span>
        </div>

        <div className="z-10 w-full">
           <div className="flex items-center gap-2 mb-2">
             <Typewriter texts={[
               "INCINERATION IS NOT A BUSINESS STRATEGY.",
               "BURY THE GUESSWORK. NOT THE GARMENTS.",
               "EVERY SKU HAS A STORY. WE WRITE THE ENDING.",
               "THE INDUSTRY BURNS IT. WE SELL IT.",
               "FROM OVERLOOKED TO SOLD OUT."
             ]} />
           </div>
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
             <div>
               <h1 className="text-5xl md:text-7xl font-serif tracking-tighter leading-tight mb-2">
                 The <span className="italic text-brass font-light">{view === 'catalogue' ? 'Selection' : 'Manifesto'}</span>
               </h1>
               <p className="font-sans text-[10px] uppercase tracking-[2px] text-zinc-500">YOUR CURATED AI EDIT · {urgentItems.length} ALERTS ACTIVE</p>
             </div>
             <div className="flex items-center gap-6 pb-2">
                <button className="font-sans hover:text-rose-600 flex items-center gap-2 text-[10px] uppercase tracking-[2px] border-b border-rose-100 pb-1">
                  <Bell className="w-3.5 h-3.5 text-rose-600" />
                  <span>ALERTS ({urgentItems.length})</span>
                </button>
             </div>
           </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {view === 'catalogue' ? (
          <motion.div 
            key="catalogue"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {/* Alert Banner - Agent 0 Output */}
            {activeCatalogue.length > 0 && urgentItems.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 p-[14px] bg-white border border-rose-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group rounded-2xl shadow-sm"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-rose-600" />
                <div className="flex items-center gap-6 relative z-10">
                  <div className="w-12 h-12 bg-rose-600 flex items-center justify-center text-white shrink-0 relative rounded-xl">
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute inset-0 bg-rose-600/50 rounded-full"
                    />
                    <AlertCircle className="w-6 h-6 relative z-10" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                       <span className="font-sans text-[10px] text-rose-600 font-bold uppercase tracking-[2px]">Live AI Stream // Active Monitoring</span>
                       <div className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-serif italic mb-1 leading-tight">Critical Attrition Identified</h3>
                    <p className="text-zinc-500 font-light max-w-xl text-[10px] uppercase tracking-wider">
                      AI analysis has identified <span className="font-bold text-rose-600">{urgentItems.length} items</span> requiring immediate terminal intervention. 
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-4">
                    {urgentItems.map((item, i) => (
                      <div key={item.sku} className="relative group/thumb">
                        <motion.div 
                          whileHover={{ y: -5, zIndex: 10 }}
                          className="w-12 h-16 border-2 border-white overflow-hidden shadow-lg relative cursor-pointer rounded-lg bg-zinc-100" 
                          onClick={() => analyseProduct(item.sku)}
                        >
                          <img 
                            src={item.image || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600"} 
                            className="w-full h-full object-cover transition-all duration-700" 
                            alt="" 
                            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600" }}
                          />
                        </motion.div>
                      </div>
                    ))}
                  </div>
                  <div className="hidden md:block w-24 h-16 overflow-hidden rounded-xl bg-zinc-50 shrink-0">
                    <img 
                      src={urgentItems[0]?.image || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600"} 
                      className="w-full h-full object-cover opacity-50 grayscale" 
                      alt="" 
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600" }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeCatalogue.map((product, index) => (
                <ProductCard 
                  key={product.sku} 
                  product={product} 
                  index={index}
                  isDispatched={dispatchedSkus.has(product.sku)}
                  onAnalyze={() => analyseProduct(product.sku)} 
                />
              ))}
              <motion.div 
                whileHover={{ scale: 0.98 }}
                onClick={() => setShowAddModal(true)}
                className="editorial-card p-6 flex flex-col items-center justify-center border-dashed border-zinc-200 text-center group cursor-pointer aspect-[3/4] rounded-[48px]"
              >
                <div className="w-16 h-16 rounded-full border border-zinc-100 flex items-center justify-center mb-6 group-hover:bg-zinc-950 group-hover:text-white transition-all duration-500">
                  <Plus className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-serif italic mb-2 tracking-tight">Expand Collection</h3>
                <p className="font-sans text-[10px] font-light text-zinc-400 uppercase tracking-[2px] leading-relaxed">Ingest CSV / ERP Sync / <br/> Manual Dataset</p>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <ImpactDashboard data={impactData} onBack={() => setView('catalogue')} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showProtocolAlert && (
          <ProtocolAlert onClose={() => setShowProtocolAlert(false)} catalogue={catalogue} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddModal && (
          <AddProductModal 
            onClose={() => setShowAddModal(false)}
            onAdd={(newP) => {
              setCatalogue(prev => [...prev, newP].sort((a,b) => b.risk - a.risk));
              setShowAddModal(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(isAnalysing || analysisResult || analysisError) && (
          <AnalysisModal 
            product={selectedProduct} 
            isAnalysing={isAnalysing} 
            result={analysisResult} 
            error={analysisError}
            isDispatched={dispatchedSkus.has(selectedProduct?.sku)}
            onDispatch={(res) => onDispatch(selectedProduct.sku, res)}
            onClose={() => { 
              setIsAnalysing(false);
              setSelectedProduct(null); 
              setAnalysisResult(null); 
              setAnalysisError(null);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Specialized Impact View ---
function ImpactDashboard({ data, onBack }) {
  const totals = data.reduce((acc, curr) => ({
    revenue: acc.revenue + (curr.agent4?.totalRevenue || 0),
    textile: acc.textile + (curr.agent4?.textileSaved || 0),
    co2: acc.co2 + (curr.agent4?.co2Avoided || 0),
    rescued: acc.rescued + (curr.agent4?.rescuedUnits || 0)
  }), { revenue: 0, textile: 0, co2: 0, rescued: 0 });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-16 pb-32"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-6 bg-white border border-zinc-100 rounded-[40px] shadow-sm">
           <span className="font-sans text-zinc-400 block mb-2 uppercase tracking-[2px] text-[10px]">Capital Rescued</span>
           <span className="text-5xl font-serif italic text-brass">₹{(totals.revenue / 100000).toFixed(1)}L</span>
        </div>
        <div className="p-6 bg-white border border-zinc-100 rounded-[40px] shadow-sm">
           <span className="font-sans text-zinc-400 block mb-2 uppercase tracking-[2px] text-[10px]">Textile Saved</span>
           <span className="text-5xl font-serif italic">{totals.textile}kg</span>
        </div>
        <div className="p-6 bg-white border border-zinc-100 rounded-[40px] shadow-sm">
           <span className="font-sans text-zinc-400 block mb-2 uppercase tracking-[2px] text-[10px]">CO2 Avoided</span>
           <span className="text-5xl font-serif italic text-rose-600">{totals.co2}kg</span>
        </div>
        <div className="p-6 bg-white border border-zinc-100 rounded-[40px] shadow-sm">
           <span className="font-sans text-zinc-400 block mb-2 uppercase tracking-[2px] text-[10px]">Items Rescued</span>
           <span className="text-5xl font-serif italic">{totals.rescued}u</span>
        </div>
      </div>

      <div className="bg-white border border-zinc-100 rounded-[48px] overflow-hidden">
        <div className="p-6 border-b border-zinc-50 flex items-center justify-between">
           <h3 className="text-3xl font-serif italic">Protocol Deployment Log</h3>
           <span className="font-sans text-zinc-400 uppercase tracking-[2px] text-[10px]">{data.length} AUTHORIZED EVENTS</span>
        </div>
        <div className="overflow-x-auto no-scrollbar">
           <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="bg-zinc-50/50 font-sans text-[10px] uppercase tracking-[2px] text-zinc-400">
                  <th className="px-6 py-4 font-normal">Timestamp</th>
                  <th className="px-6 py-4 font-normal">Identified SKU</th>
                  <th className="px-6 py-4 font-normal">Strategy Channel</th>
                  <th className="px-6 py-4 font-normal hidden md:table-cell">Routing Status</th>
                  <th className="px-6 py-4 font-normal text-right">Est. Recovery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {data.map((item, i) => (
                  <tr key={i} className="group hover:bg-zinc-50/30 transition-all">
                    <td className="px-6 py-4 text-[10px] font-mono text-zinc-400">{new Date(item.timestamp).toLocaleTimeString()}</td>
                    <td className="px-6 py-4">
                       <span className="font-serif italic text-lg">{item.product}</span>
                       <p className="font-mono text-[8px] text-zinc-300">{item.sku}</p>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex flex-wrap gap-1">
                          {item.agent2?.strategy.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-zinc-100 rounded text-[6px] font-mono uppercase tracking-widest">{s.channel}</span>
                          ))}
                       </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                       <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                          <span className="font-sans text-[10px] text-zinc-950 uppercase tracking-[2px]">SENT TO LOGISTICS & CSR</span>
                       </div>
                    </td>
                    <td className="px-6 py-4 font-serif italic text-xl text-right">₹{(item.agent4?.totalRevenue || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
           </table>
           {data.length === 0 && (
             <div className="py-32 flex flex-col items-center justify-center text-center opacity-30">
               <Package className="w-12 h-12 mb-4" />
               <p className="font-sans text-[10px] uppercase tracking-[2px] text-zinc-400">No strategies authorized in this session</p>
             </div>
           )}
        </div>
      </div>
    </motion.div>
  );
}

// --- Critical Protocol Alert ---
function ProtocolAlert({ onClose, catalogue }) {
  const ultraItems = catalogue.filter(p => p.risk >= 95);
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-12">
       <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-rose-950/80 backdrop-blur-2xl"
       />
       <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-4xl bg-white rounded-[40px] overflow-hidden shadow-2xl p-10 flex flex-col items-center text-center"
       >
          <div className="w-16 h-16 bg-rose-600 rounded-2xl flex items-center justify-center text-white mb-8 shadow-2xl shadow-rose-200">
             <AlertCircle className="w-8 h-8 animate-pulse" />
          </div>
          <div className="flex items-center gap-2 mb-4 text-rose-600">
             <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
             <span className="font-sans text-[10px] uppercase tracking-[2px] font-bold">Priority-1 Override</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-serif italic tracking-tighter mb-4 max-w-2xl">
             System Bypass <br/> <span className="text-zinc-300">Required Immediately</span>
          </h2>
          <p className="font-sans text-[12px] text-zinc-500 uppercase tracking-[2px] mb-8 leading-relaxed max-w-xl">
             Authentication successful. The Live Monitoring System has detected <span className="font-bold text-rose-600">{ultraItems.length} SKUs</span> with a terminal risk score above 95%. Immediate remediation authorization is required to prevent portfolio contagion.
          </p>
          <div className="flex gap-4 mb-8 overflow-x-auto pb-4 w-full max-w-full no-scrollbar">
             {ultraItems.map(item => (
                <div key={item.sku} className="w-24 md:w-32 h-36 md:h-44 bg-zinc-50 rounded-2xl overflow-hidden shrink-0 border border-zinc-100 shadow-sm relative group">
                   <img src={item.image || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600"} 
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                      alt="" 
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600" }} />
                   <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent">
                      <p className="text-[6px] text-white font-mono uppercase tracking-widest">{item.sku}</p>
                   </div>
                </div>
             ))}
          </div>
          <div className="flex gap-4">
             <button 
              onClick={onClose}
              className="px-8 py-4 bg-zinc-950 text-white rounded-full font-sans text-[10px] uppercase tracking-[2px] hover:bg-zinc-800 transition-all shadow-xl"
             >
                Acknowledge Risk
             </button>
             <button 
              onClick={onClose}
              className="px-8 py-4 bg-white text-zinc-950 border border-zinc-200 rounded-full font-sans text-[10px] uppercase tracking-[2px] hover:bg-zinc-50 transition-all font-bold"
             >
                Review Items
             </button>
          </div>
       </motion.div>
    </div>
  );
}

// --- Specialized Impact View ---
function ProductCard({ product, onAnalyze, index, isDispatched }) {
  const riskClass = product.risk > 80 ? 'risk-red' : product.risk > 50 ? 'risk-amber' : 'risk-green';
  const scoreColor = product.risk >= 80 ? 'text-rose-600' : product.risk >= 60 ? 'text-[#D4AF37]' : 'text-zinc-400';
  const burnRate = Math.floor(product.units * product.cost / 90);
  const [counter, setCounter] = useState(burnRate);
  
  const fallbackImage = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600";

  useEffect(() => {
    if (product.risk > 80) {
      const interval = setInterval(() => {
        setCounter(prev => prev + Math.floor(Math.random() * 80));
      }, 800);
      return () => clearInterval(interval);
    }
  }, [product.risk]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      transition={{ delay: index * 0.1, duration: 0.8 }}
      className={`editorial-card relative ${riskClass} group overflow-hidden rounded-[24px]`}
    >
      {isDispatched && (
        <div className="absolute top-0 left-0 w-full h-1 bg-zinc-950 z-20" />
      )}
      <div className="h-[200px] overflow-hidden bg-[#F9F9F9] mb-4 relative">
        <img 
          src={product.image || fallbackImage} 
          className="w-full h-full object-cover filter grayscale-[0.2] contrast-[1.1] transition-transform duration-[3000ms] group-hover:scale-110" 
          alt={product.product} 
          onError={(e) => { e.target.src = fallbackImage }}
        />
        {product.risk > 80 && (
          <div className="absolute top-0 right-0 bg-rose-600 text-white px-3 py-1 font-serif italic text-xs">
             Critical Alert
          </div>
        )}
        {isDispatched && (
          <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm flex items-center justify-center">
             <div className="p-4 bg-white rounded-full flex items-center gap-2 px-6">
                <CheckCircle2 className="w-4 h-4 text-zinc-950" />
                <span className="tech-mono text-[8px]">PROTOCOL DEPLOYED</span>
             </div>
          </div>
        )}
      </div>
      <div className="px-5 pb-6">
        <div className="flex justify-between items-baseline mb-2">
           <h3 className="text-2xl font-serif italic tracking-tighter leading-tight">{product.product}</h3>
           <span className="font-mono text-zinc-300 text-[8px] tracking-widest">{product.sku}</span>
        </div>
        <div className="flex gap-4 font-sans text-[10px] font-bold text-zinc-400 mb-4 border-b border-zinc-50 pb-4 uppercase tracking-[2px]">
           <span>{product.category}</span>
           <span className="text-zinc-100">|</span>
           <span className={scoreColor}>Score {product.risk}%</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
           <div className="p-3 bg-zinc-50 rounded-xl">
              <span className="font-sans text-zinc-400 !text-[8px] block mb-0.5 tracking-[2px] uppercase">Original MRP</span>
              <span className="text-lg font-serif italic line-through opacity-40">₹{(product.mrp || 0).toLocaleString()}</span>
           </div>
           <div className="p-3 bg-zinc-50 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/10 rounded-full -mr-6 -mt-6" />
              <span className="font-sans text-emerald-600 !text-[8px] block mb-0.5 tracking-[2px] uppercase">Market Value</span>
              <span className="text-lg font-serif italic text-emerald-600">₹{(product.marketPrice || product.mrp).toLocaleString()}</span>
           </div>
        </div>
        
        {!isDispatched && product.risk > 80 && (
           <div className="mb-6 flex flex-col gap-0.5">
              <span className="font-sans text-rose-300 !text-[8px] uppercase tracking-[2px]">₹ lost today</span>
              <span className="text-3xl font-serif tracking-tighter leading-none text-rose-600">₹{(counter || 0).toLocaleString()}</span>
           </div>
        )}

        <button 
          onClick={onAnalyze}
          disabled={isDispatched}
          className={`luxury-button w-full !h-10 !px-0 bg-white text-zinc-950 border border-zinc-950 hover:bg-zinc-950 hover:text-white transition-all overflow-hidden relative group/btn ${isDispatched ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
        >
          <span className="relative z-10 font-sans text-[10px] uppercase tracking-[2px]">{isDispatched ? 'LOGGED: DISPATCHED' : 'Remediate Risk'}</span>
          <div className="absolute inset-x-0 bottom-0 h-0 bg-rose-600 group-hover:h-full transition-all duration-300 opacity-0 group-hover:opacity-10" />
        </button>
      </div>
    </motion.div>
  );
}

// --- Social Mockup Components ---
function InstagramStory({ content, product }) {
  const fallbackImage = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600";
  return (
    <div className="w-full max-w-[280px] mx-auto aspect-[9/16] bg-zinc-900 rounded-3xl overflow-hidden relative shadow-2xl border border-white/10">
      <img src={product.image || fallbackImage} className="w-full h-full object-cover opacity-100" alt="" onError={(e) => e.target.src = fallbackImage} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />
      
      {/* Top UI */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-full border-2 border-pink-500 p-0.5">
             <div className="w-full h-full bg-zinc-800 rounded-full" />
           </div>
           <span className="text-[10px] font-bold text-white tracking-tight">deadstock_ai</span>
        </div>
      </div>

      {/* Content */}
      <div className="absolute inset-x-6 bottom-12 text-center">
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 mb-4">
           <p className="text-sm font-medium text-white italic leading-tight">"{content}"</p>
        </div>
        <button className="w-full py-2 bg-white text-black text-[10px] font-bold rounded-lg uppercase tracking-tighter shadow-lg">Shop Limited Drop</button>
      </div>
    </div>
  );
}

function WhatsAppChat({ content }) {
  return (
    <div className="w-full bg-[#0b141a] rounded-2xl overflow-hidden border border-white/5">
      <div className="bg-[#1f2c33] p-3 flex items-center gap-3">
        <div className="w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center">
           <Smartphone className="w-4 h-4 text-zinc-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-white">ReVogue Support</p>
          <p className="text-[8px] text-emerald-500">online</p>
        </div>
      </div>
      <div className="p-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat bg-center opacity-40 absolute inset-0 pointer-events-none" />
      <div className="p-4 relative">
        <div className="bg-[#005c4b] p-3 rounded-xl rounded-tl-none max-w-[85%] shadow-md">
          <p className="text-[11px] text-white leading-relaxed">{content}</p>
          <div className="flex justify-end mt-1">
             <span className="text-[8px] text-white/50 lowercase">12:35 PM</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalysisModal({ product, isAnalysing, result, error, onClose, isDispatched, onDispatch }) {
  const [activeStep, setActiveStep] = useState(1);
  const [isDispatching, setIsDispatching] = useState(false);
  const steps = ["Scanning", "Early Warning", "Recovery Strategy", "Campaign", "ESG Impact"];

  const handleDownloadReport = () => {
    if (!result || !product) return;
    
    const doc = new jsPDF();
    
    // Theme Colors
    const brass = [184, 134, 11]; // #B8860B
    const dark = [24, 24, 27];   // zinc-950
    
    // Header
    doc.setFillColor(249, 249, 249); // alabaster
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(brass[0], brass[1], brass[2]);
    doc.setFont("times", "italic");
    doc.setFontSize(28);
    doc.text("ReVogue AI Intelligence", 20, 25);
    
    doc.setDrawColor(brass[0], brass[1], brass[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);
    
    doc.setTextColor(dark[0], dark[1], dark[2]);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`SKU IDENT: ${product.sku} | GENERATED: ${new Date().toLocaleString()}`, 20, 37);
    
    // Product Details Section
    doc.setFont("times", "bold");
    doc.setFontSize(16);
    doc.text("I. Product Authentication", 20, 55);
    
    autoTable(doc, {
      startY: 60,
      head: [['Metric', 'Value']],
      body: [
        ['Product Name', product.product],
        ['Category', product.category || 'Premium Silk/Textile'],
        ['Original MRP', `₹${product.mrp.toLocaleString()}`],
        ['Current Market Price', `₹${(product.marketPrice || product.mrp).toLocaleString()}`],
        ['Inventory Units', (product.units || 0).toString()],
        ['System Risk Score', `${product.risk || 0}%`],
        ['Projected Burn Rate', `₹${Math.floor((product.units || 0) * (product.cost || 0) / 90).toLocaleString()} / day`]
      ],
      theme: 'plain',
      headStyles: { textColor: brass, fontStyle: 'bold' },
      styles: { font: 'times', fontSize: 11, cellPadding: 5 }
    });
    
    // Agent Reasoning
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFont("times", "bolditalic");
    doc.setFontSize(14);
    doc.text("II. Strategic Assessment (Agent 01)", 20, finalY);
    
    doc.setFont("times", "normal");
    doc.setFontSize(10);
    const splitReasoning = doc.splitTextToSize(result.agent1.reasoning, 170);
    doc.text(splitReasoning, 20, finalY + 8);
    
    // Recovery Strategy Table
    finalY = finalY + 8 + (splitReasoning.length * 5) + 10;
    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.text("III. Deployment Protocol", 20, finalY);
    
    autoTable(doc, {
      startY: finalY + 5,
      head: [['Channel', 'Allocation', 'Unit Price', 'Recovery Revenue']],
      body: result.agent2.strategy.map(s => [
        s.channel.toUpperCase(),
        `${s.units} Units`,
        `₹${s.price}`,
        `₹${(s.revenue || 0).toLocaleString()}`
      ]),
      theme: 'grid',
      headStyles: { fillColor: dark, textColor: [255, 255, 255] },
      styles: { font: 'times', fontSize: 10 }
    });

    // Campaign Content
    finalY = doc.lastAutoTable.finalY + 15;
    doc.setFont("times", "bolditalic");
    doc.setFontSize(14);
    doc.text("IV. Creative Campaign Direction (Agent 03)", 20, finalY);
    
    doc.setFont("times", "bold");
    doc.setFontSize(10);
    doc.text("Social Media (Instagram):", 20, finalY + 8);
    doc.setFont("times", "normal");
    const splitInsta = doc.splitTextToSize(result.agent3.instagram, 170);
    doc.text(splitInsta, 20, finalY + 14);

    finalY = finalY + 14 + (splitInsta.length * 5) + 5;
    doc.setFont("times", "bold");
    doc.text("Personalized Outreach (WhatsApp):", 20, finalY);
    doc.setFont("times", "normal");
    const splitWA = doc.splitTextToSize(result.agent3.whatsapp, 170);
    doc.text(splitWA, 20, finalY + 6);
    
    // ESG Impact
    finalY = finalY + 6 + (splitWA.length * 5) + 10;
    if (finalY > 250) { doc.addPage(); finalY = 20; }
    doc.setFont("times", "bolditalic");
    doc.setFontSize(14);
    doc.text("V. Environmental & Tax Impact", 20, finalY);
    
    autoTable(doc, {
      startY: finalY + 5,
      body: [
        ['Textile Waste Prevented', `${result.agent4.textileSaved} Kilograms`],
        ['Carbon Footprint Offset', `${result.agent4.co2Avoided} kg CO2e`],
        ['Social Units Rescued', result.agent4.rescuedUnits],
        ['Corporate Tax Advantage', `₹${(result.agent4.taxBenefit || 0).toLocaleString()} (Section 80G)`]
      ],
      theme: 'plain',
      styles: { font: 'times', fontSize: 11, cellPadding: 4 }
    });
    
    // Side Note
    finalY = doc.lastAutoTable.finalY + 20;
    doc.setFont("times", "italic");
    doc.setFontSize(9);
    const narrative = doc.splitTextToSize(result.agent4.narrative, 170);
    doc.text(narrative, 20, finalY);
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(180);
    doc.text("ReVogue Intelligence Report - Proprietary Selection Archives", 105, 285, { align: "center" });
    
    doc.save(`ReVogue_Report_${product.sku}.pdf`);
  };

  const handleDispatch = () => {
    setIsDispatching(true);
    setTimeout(() => {
      onDispatch(result);
      setIsDispatching(false);
    }, 1500);
  };

  // Handle agent sequence timing as per PRD
  useEffect(() => {
    if (result) {
      const timers = [
        setTimeout(() => setActiveStep(2), 800),
        setTimeout(() => setActiveStep(3), 1800),
        setTimeout(() => setActiveStep(4), 2800),
        setTimeout(() => setActiveStep(5), 3600),
      ];
      return () => timers.forEach(clearTimeout);
    } else {
      setActiveStep(1);
    }
  }, [result]);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-3xl"
      />
      <motion.div 
        layoutId={`card-${product.sku}`}
        className="relative w-full max-w-5xl max-h-[90vh] bg-[#F9F9F9] rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] flex flex-col"
      >
        <div className="sticky top-0 z-10 bg-white/40 backdrop-blur-xl border-b border-zinc-100 p-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center relative overflow-hidden group">
              <BarChart3 className="w-6 h-6 text-zinc-950 group-hover:scale-110 transition-slow" />
            </div>
            <div>
              <h2 className="text-2xl font-serif italic tracking-tight text-zinc-950 mb-0.5">Deployment <span className="text-zinc-400">Analysis</span></h2>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[8px] text-zinc-400 tracking-widest">{product.sku}</span>
                <div className="w-1 h-1 rounded-full bg-zinc-200" />
                <span className="font-sans text-[10px] text-zinc-600 uppercase tracking-[2px]">{product.product}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-white border border-zinc-200 rounded-full flex items-center justify-center hover:bg-zinc-50 transition-all group">
            <Plus className="rotate-45 w-5 h-5 text-zinc-400 group-hover:text-zinc-950 transition-all font-light" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          {/* Price & Velocity Analytics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="p-5 bg-white border border-zinc-100 rounded-3xl">
               <span className="font-sans text-zinc-400 text-[10px] uppercase tracking-[2px] block mb-2">Original MRP</span>
               <span className="text-3xl font-serif italic text-zinc-300 line-through tracking-tighter">₹{(product.mrp || 0).toLocaleString()}</span>
            </div>
            <div className="p-5 bg-zinc-950 text-white rounded-3xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12" />
               <span className="font-sans text-zinc-400 text-[10px] uppercase tracking-[2px] block mb-2">Market Price</span>
               <span className="text-3xl font-serif italic text-emerald-400 tracking-tighter">₹{(product.marketPrice || product.mrp).toLocaleString()}</span>
            </div>
            <div className="p-5 bg-white border border-zinc-100 rounded-3xl">
               <span className="font-sans text-zinc-400 text-[10px] uppercase tracking-[2px] block mb-2">Cost Basis</span>
               <span className="text-3xl font-serif italic text-zinc-950 tracking-tighter">₹{(product.cost || 0).toLocaleString()}</span>
            </div>
            <div className="p-5 bg-white border border-zinc-100 rounded-3xl">
               <span className="font-sans text-zinc-400 text-[10px] uppercase tracking-[2px] block mb-2">Sell-Thru Velocity</span>
               <span className="text-3xl font-serif italic text-rose-600 tracking-tighter">{product.sellThru}%</span>
            </div>
          </div>

          {/* Pipeline Visualizer */}
          <div className="flex justify-between mb-12 relative px-4 overflow-x-auto py-4 mask-fade-edges lg:mask-none">
            <div className="absolute top-[2.25rem] left-0 min-w-full h-[1px] bg-zinc-200 z-0" />
            <motion.div 
              className="absolute top-[2.25rem] left-0 h-[1px] bg-zinc-950 z-0"
              initial={{ width: 0 }}
              animate={{ width: `${(activeStep - 1) * 25}%` }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
            {steps.map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center gap-2 min-w-[80px]">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-700 ${
                  i + 1 < activeStep ? 'bg-zinc-950 border-zinc-950 text-white shadow-xl shadow-zinc-200' : 
                  i + 1 === activeStep ? 'bg-white border-zinc-950 text-zinc-950 ring-4 ring-zinc-50' : 
                  'bg-white border-zinc-200 text-zinc-300'
                }`}>
                  {i + 1 < activeStep ? <CheckCircle2 className="w-4 h-4 text-white" /> : <span className="font-mono text-[10px]">{i}</span>}
                </div>
                <span className={`font-sans text-[8px] tracking-[2px] uppercase text-center ${i + 1 === activeStep ? 'text-zinc-950 font-bold' : 'text-zinc-300'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {error ? (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
                 <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-6">
                   <AlertCircle className="w-8 h-8" />
                 </div>
                 <h3 className="text-2xl font-serif italic mb-2">Analysis Interrupted</h3>
                 <p className="text-zinc-500 max-w-md mb-8">{error}</p>
                 <button 
                  onClick={onClose}
                  className="px-8 py-3 bg-zinc-950 text-white tech-mono text-[10px] uppercase tracking-widest rounded-full"
                 >
                   Return to Dashboard
                 </button>
              </div>
            ) : (
              <>
                {/* Agent 1: Early Warning */}
            <AgentCard 
              title="Agent 01 // Early Warning" 
              source="CALCULATED + LLM"
              active={activeStep >= 2} 
              loading={activeStep === 1}
            >
              {result && (
                <div className="space-y-8 text-left">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 bg-rose-50 rounded-3xl border border-rose-100">
                      <span className="font-sans text-[10px] text-rose-600 mb-2 block uppercase tracking-[2px]">Risk Index</span>
                      <span className="text-4xl font-serif italic text-rose-600">{result.agent1.riskScore}<span className="text-sm opacity-50 ml-1">/100</span></span>
                    </div>
                    <div className="p-6 bg-white rounded-3xl border border-zinc-100">
                      <span className="font-sans text-[10px] text-zinc-400 mb-2 block uppercase tracking-[2px]">Inventory Age</span>
                      <span className="text-3xl font-serif italic text-zinc-950">{product.weeks} <span className="text-sm opacity-50 ml-1">weeks</span></span>
                    </div>
                  </div>
                  <div className="p-6 border-l-2 border-zinc-950 bg-zinc-50">
                    <p className="text-sm leading-relaxed text-zinc-500 italic">
                      {result.agent1.reasoning}
                    </p>
                  </div>
                </div>
              )}
            </AgentCard>

            {/* Agent 2: Recovery Strategy */}
            <AgentCard 
              title="Agent 02 // Recovery Strategist" 
              source="RULE-GUIDED LLM"
              active={activeStep >= 3} 
              loading={activeStep === 2}
            >
               {result && (
                <div className="flex flex-col gap-8 md:flex-row items-center text-left">
                  <div className="w-48 h-48 relative shrink-0">
                    <Doughnut 
                      data={{
                        labels: result.agent2.strategy.map(s => s.channel),
                        datasets: [{
                          data: result.agent2.strategy.map(s => s.units),
                          backgroundColor: ['#09090b', '#71717a', '#a1a1aa', '#e4e4e7'],
                          borderWidth: 0,
                          hoverOffset: 15
                        }]
                      }}
                      options={{ 
                        cutout: '80%', 
                        plugins: { legend: { display: false }},
                        animation: {
                          animateRotate: true,
                          animateScale: true,
                          duration: 2000,
                          easing: 'easeOutQuart'
                        }
                      }}
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="font-sans text-[8px] text-zinc-400 opacity-40 uppercase tracking-[2px]">Revenue Target</span>
                      <span className="text-xl font-serif text-zinc-950 font-bold">₹{(result.agent4.totalRevenue / 100000).toFixed(1)}L</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-3 w-full">
                    {result.agent2.strategy.map((s, i) => (
                      <div key={i} className="flex justify-between items-center p-3 border-b border-zinc-100">
                        <div className="flex items-center gap-2">
                           <div className={`w-1.5 h-1.5 rounded-full bg-zinc-950`} />
                           <span className="font-sans text-[10px] text-zinc-600 uppercase tracking-[2px]">{s.channel}</span>
                        </div>
                        <span className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">{s.units}u</span>
                      </div>
                    ))}
                    <div className="mt-4 p-4 bg-zinc-950 text-white rounded-lg">
                       <p className="font-sans text-[8px] text-zinc-400 mb-1 uppercase tracking-[2px]">Bundle Detection Intelligence</p>
                       <p className="text-[10px] font-serif italic">Recommend pairing with accessorized items from SS'24 catalogue (SKU: ACC-011) to boost flash sell-thru by 18%.</p>
                    </div>
                  </div>
                </div>
              )}
            </AgentCard>

            {/* Agent 3: Flash Campaign */}
            <AgentCard 
              title="Agent 03 // Flash Campaign" 
              source="FULLY LLM GENERATED"
              active={activeStep >= 4} 
              loading={activeStep === 3}
            >
               {result && (
                <div className="grid grid-cols-1 gap-12 text-left">
                  <div className="space-y-4">
                     <span className="font-sans text-[10px] text-zinc-400 block border-b border-zinc-100 pb-2 uppercase tracking-[2px]">Channel: Instagram Dynamic</span>
                     <div className="relative group/social">
                        <InstagramStory content={result.agent3.instagram} product={product} />
                        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 opacity-0 group-hover/social:opacity-100 transition-opacity">
                           <p className="text-[6px] text-white font-sans uppercase tracking-[2px]">IMAGE GEN: OUT OF SCOPE</p>
                        </div>
                     </div>
                  </div>
                  <div className="space-y-4">
                     <span className="font-sans text-[10px] text-zinc-400 block border-b border-zinc-100 pb-2 uppercase tracking-[2px]">Channel: WhatsApp CRM</span>
                     <WhatsAppChat content={result.agent3.whatsapp} />
                  </div>
                </div>
              )}
            </AgentCard>

            {/* Agent 4: ESG Reporter */}
            <AgentCard 
              title="Agent 04 // ESG Impact" 
              source="MATH + COMPLIANCE"
              active={activeStep >= 5} 
              loading={activeStep === 4}
            >
               {result && (
                <div className="space-y-12">
                  <div className="grid grid-cols-2 gap-12 border-b border-zinc-100 pb-12">
                    <div className="flex flex-col gap-2">
                      <span className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">Waste Diverted</span>
                      <span className="text-5xl font-serif italic">{result.agent4.textileSaved} <span className="text-lg">kg</span></span>
                    </div>
                    <div className="flex flex-col gap-2">
                       <span className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">CO2 Avoided</span>
                       <span className="text-5xl font-serif italic">{result.agent4.co2Avoided} <span className="text-lg text-rose-600">kg</span></span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-12">
                     <div className="flex flex-col gap-2">
                        <span className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">Tax Advantage</span>
                        <span className="text-[10px] font-bold">₹{(result.agent4.taxBenefit || 0).toLocaleString()} (Section 80G)</span>
                     </div>
                      <button 
                        onClick={handleDownloadReport}
                        className="luxury-button !h-12 !text-sm border border-zinc-950 bg-white text-zinc-950 flex items-center justify-center gap-3 active:scale-95 transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Report</span>
                      </button>
                  </div>
                </div>
              )}
            </AgentCard>
              </>
            )}
          </div>

          {result && activeStep === 5 && (
            <div className="mt-20">
               <div className="flex flex-col md:flex-row items-center justify-between p-12 bg-zinc-950 text-white rounded-[40px] gap-8">
                  <div className="max-w-xl">
                     <h3 className="text-4xl font-serif italic mb-2">Protocol Authorization</h3>
                     <p className="text-zinc-400 text-sm font-light">Deploy strategies across Flash Sale, B2B, and ESG donation channels. This action is logged for sustainability compliance auditing.</p>
                  </div>
                  <button 
                    onClick={handleDispatch}
                    disabled={isDispatched || isDispatching}
                    className="h-12 px-8 bg-white text-zinc-950 rounded-full font-sans text-[10px] items-center gap-3 disabled:opacity-50 disabled:bg-zinc-800 disabled:text-zinc-500 flex justify-center hover:bg-zinc-200 transition-all shadow-xl uppercase tracking-[2px]"
                  >
                    {isDispatching ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isDispatched ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {isDispatching ? 'AUTHORIZING...' : isDispatched ? 'PROTOCOL DEPLOYED' : 'AUTHORIZE DISPATCH'}
                  </button>
               </div>
            </div>
          )}

          {result && activeStep === 5 && <WhatIfSimulator originalResult={result} />}
        </div>
      </motion.div>
    </div>
  );
}

function AgentCard({ title, children, active, loading, source }) {
  return (
    <div className={`p-6 rounded-[24px] transition-all duration-700 relative group overflow-hidden ${
      active ? 'bg-white border border-zinc-100 shadow-sm' : 
      loading ? 'bg-white/50 border border-zinc-50' :
      'bg-transparent border border-zinc-50 opacity-10 grayscale pointer-events-none'
    }`}>
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-zinc-50">
        <div>
          <h3 className={`font-sans text-[10px] uppercase tracking-[2px] font-bold transition-all inline-block mr-3 ${active ? 'text-zinc-950' : 'text-zinc-400'}`}>{title}</h3>
          {source && (
            <span className="font-mono text-zinc-300 px-2 py-0.5 border border-zinc-100 rounded uppercase text-[6px] tracking-widest">{source}</span>
          )}
        </div>
        {loading && <Loader2 className="w-4 h-4 text-zinc-950 animate-spin" />}
        {active && !loading && <div className="w-1.5 h-1.5 rounded-full bg-zinc-950" />}
      </div>
      <div className="relative min-h-[140px]">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-0.5 bg-zinc-100 rounded-full overflow-hidden relative">
               <motion.div 
                 initial={{ x: '-100%' }}
                 animate={{ x: '100% '}}
                 transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                 className="w-full h-full bg-zinc-950 absolute inset-0"
               />
            </div>
            <span className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">Agent Processing...</span>
          </div>
        )}
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: active ? 1 : 0, y: active ? 0 : 20 }}
           transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

function AddProductModal({ onClose, onAdd }) {
  const [formData, setFormData] = useState({
    sku: 'REF-' + Math.floor(Math.random()*1000),
    product: '',
    category: 'Women SS25',
    units: 1000,
    cost: 500,
    mrp: 1200,
    marketPrice: 1000,
    weeks: 4,
    sellThru: 20,
    image: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simple mock risk calc for demo
    const p = {
      ...formData,
      image: formData.image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600",
      risk: formData.sellThru < 30 ? Math.floor(80 + Math.random()*15) : Math.floor(40 + Math.random()*20)
    };
    
    try {
      const res = await fetch('/api/catalogue/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p),
        credentials: 'include'
      });
      if (res.ok) {
        onAdd(p);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-zinc-950/90 backdrop-blur-3xl" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-alabaster border border-zinc-100 p-8 shadow-2xl rounded-[32px] overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-brass" />
        <h2 className="text-3xl md:text-4xl font-serif italic mb-6">New Acquisition</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="col-span-full border border-dashed border-zinc-200 rounded-2xl p-6 flex flex-col items-center justify-center group hover:border-brass transition-all bg-white/50 relative overflow-hidden h-32 md:h-40">
            {formData.image ? (
              <div className="absolute inset-0 flex items-center justify-center group/img">
                <img src={formData.image} className="w-full h-full object-cover" alt="Preview" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                   <button 
                    type="button" 
                    onClick={() => setFormData({...formData, image: ''})}
                    className="p-3 bg-white text-rose-600 rounded-full"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              </div>
            ) : (
              <>
                <Camera className="w-8 h-8 text-zinc-300 mb-2 group-hover:text-brass transition-all" />
                <p className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">Capture or Upload Item Visual</p>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  onChange={handleImageUpload}
                />
              </>
            )}
          </div>

          <div className="group border-b border-zinc-100">
            <label className="font-sans text-[10px] text-zinc-400 block mb-1 uppercase tracking-[2px]">Product Name</label>
            <input 
              type="text" required
              className="w-full py-2 text-xl font-serif italic focus:outline-none bg-transparent"
              onChange={e => setFormData({...formData, product: e.target.value})}
            />
          </div>
          <div className="group border-b border-zinc-100">
            <label className="font-sans text-[10px] text-zinc-400 block mb-1 uppercase tracking-[2px]">SKU Identity</label>
            <input 
              type="text" value={formData.sku} readOnly
              className="w-full py-2 text-xl font-serif italic focus:outline-none bg-transparent"
            />
          </div>
          <div className="group border-b border-zinc-100">
            <label className="font-sans text-[10px] text-zinc-400 block mb-1 uppercase tracking-[2px]">Inventory (Units)</label>
            <input 
              type="number" required
              className="w-full py-2 text-xl font-serif italic focus:outline-none bg-transparent"
              value={formData.units}
              onChange={e => setFormData({...formData, units: parseInt(e.target.value)})}
            />
          </div>
          <div className="group border-b border-zinc-100">
            <label className="font-sans text-[10px] text-zinc-400 block mb-1 uppercase tracking-[2px]">Cost (₹)</label>
            <input 
              type="number" required
              className="w-full py-2 text-xl font-serif italic focus:outline-none bg-transparent"
              value={formData.cost}
              onChange={e => setFormData({...formData, cost: parseInt(e.target.value)})}
            />
          </div>
          <div className="group border-b border-zinc-100">
            <label className="font-sans text-[10px] text-zinc-400 block mb-1 uppercase tracking-[2px]">Market Price (₹)</label>
            <input 
              type="number" required
              className="w-full py-2 text-xl font-serif italic focus:outline-none bg-transparent"
              value={formData.marketPrice}
              onChange={e => setFormData({...formData, marketPrice: parseInt(e.target.value)})}
            />
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="font-sans text-[10px] text-zinc-400 hover:text-zinc-950 py-4 uppercase tracking-[2px]"
          >
            CANCEL
          </button>
          <button 
            disabled={isSubmitting}
            className="luxury-button flex items-center justify-center gap-2 !h-12"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            {isSubmitting ? 'INGESTING...' : 'INGEST SKU'}
          </button>
        </form>
      </div>
    </div>
  );
}

function WhatIfSimulator({ originalResult }) {
  const [delay, setDelay] = useState(0); 

  // Doc math: Watching recoverable drop as slider moves is most persuasive
  // Aligning with PRD Step 8: Loss ~9.5L over 6 weeks
  const riskIncrease = delay * 4.5;
  const currentRisk = Math.min(100, Math.floor(originalResult.agent1.riskScore + riskIncrease));
  const revenueLoss = delay * 160000; 
  const currentRecoverable = Math.max(200000, originalResult.agent4.totalRevenue - revenueLoss);

  return (
    <div className="mt-12 p-8 bg-[#F5F5F3] group border border-zinc-100 rounded-3xl">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-8 relative z-10">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-4">
             <div className="w-8 h-[1px] bg-zinc-400" />
             <span className="font-sans text-[10px] text-zinc-400 uppercase tracking-[2px]">Tactical Projection</span>
          </div>
          <h3 className="text-4xl md:text-5xl font-serif italic tracking-tight mb-2 leading-none">Inaction <br/>Cost Index</h3>
          <p className="font-sans text-[10px] text-zinc-500 font-light uppercase tracking-[2px]">Projected attrition over the next 6-week window.</p>
        </div>
        <div className="flex-1 w-full max-w-lg mb-4">
          <div className="flex justify-between items-end mb-4">
            <span className="font-sans text-[10px] text-zinc-950 uppercase tracking-[2px]">Temporal Delay</span>
            <span className="text-4xl font-serif italic text-rose-600 tracking-tighter">{delay} Weeks</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="6" 
            step="1"
            value={delay}
            onChange={(e) => setDelay(parseInt(e.target.value))}
            className="w-full h-[1px] bg-zinc-300 rounded-lg appearance-none cursor-pointer accent-zinc-950"
          />
          <div className="flex justify-between mt-4 font-mono text-zinc-300 !text-[8px] uppercase tracking-widest">
             <span>Immediate Action</span>
             <span>Terminal Window</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        <div className="p-6 bg-white border border-zinc-100 group rounded-2xl">
           <span className="font-sans text-zinc-400 mb-4 block text-[10px] uppercase tracking-[2px]">ATTRITION VALUATION</span>
           <span className="text-4xl font-serif italic text-rose-600">
             +₹{(revenueLoss / 100000).toFixed(1)}L
           </span>
           <p className="font-sans text-[10px] text-zinc-300 mt-4 leading-relaxed uppercase tracking-[1px]">projected capital write-off</p>
        </div>
        <div className="p-6 bg-white border border-zinc-100 rounded-2xl">
           <span className="font-sans text-zinc-400 mb-4 block text-[10px] uppercase tracking-[2px]">REVISED RISK SCORE</span>
           <span className="text-4xl font-serif italic text-zinc-950">
             {currentRisk}<span className="text-xl">.0</span>
           </span>
           <p className="font-sans text-[10px] text-zinc-300 mt-4 leading-relaxed uppercase tracking-[1px]">ESPR constraints</p>
        </div>
        <div className="p-6 bg-white border border-zinc-100 bg-zinc-950 text-white rounded-2xl">
           <span className="font-sans text-zinc-400 mb-4 block text-[10px] uppercase tracking-[2px]">NET YIELD FLOOR</span>
           <span className="text-4xl font-serif italic">
             ₹{(currentRecoverable / 100000).toFixed(1)}L
           </span>
           <p className="font-sans text-[10px] text-zinc-500 mt-4 leading-relaxed uppercase tracking-[1px]">Max recoverable revenue</p>
        </div>
      </div>
    </div>
  );
}
