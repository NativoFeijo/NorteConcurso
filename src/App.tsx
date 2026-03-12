import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  LayoutDashboard, 
  BookOpen, 
  Trophy, 
  Settings, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  BrainCircuit,
  Timer,
  BarChart3,
  Search,
  Filter,
  ArrowRight,
  FileText,
  Newspaper,
  GraduationCap,
  Download,
  Users,
  CreditCard,
  Wallet,
  ShieldCheck,
  LogOut,
  UserPlus,
  LogIn,
  AlertTriangle,
  Lock,
  Upload,
  FileUp,
  Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Subject, Question, Stats, Banca, Career, User, Payment, AdminStats } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'questions' | 'simulados' | 'stats' | 'pricing' | 'courses' | 'materials' | 'news' | 'roadmap' | 'admin'>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState<'login' | 'register' | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [careers, setCareers] = useState<Career[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, correct: 0, wrong: 0, bySubject: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    fetchData();
  }, [isLoggedIn]);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const userData = await res.json();
        if (userData) {
          setUser(userData);
          setIsLoggedIn(true);
        }
      }
    } catch (error) {
      console.error("Auth check failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setIsLoggedIn(false);
    setActiveTab('dashboard');
  };

  const fetchData = async () => {
    try {
      const [subsRes, bancasRes, careersRes, statsRes] = await Promise.all([
        fetch('/api/subjects'),
        fetch('/api/bancas'),
        fetch('/api/careers'),
        fetch('/api/stats')
      ]);
      setSubjects(await subsRes.json());
      setBancas(await bancasRes.json());
      setCareers(await careersRes.json());
      setStats(await statsRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isLoggedIn && activeTab !== 'pricing' && activeTab !== 'news' && activeTab !== 'roadmap') {
    return (
      <>
        <LandingPage 
          onLogin={() => setShowAuthModal('login')} 
          onRegister={() => setShowAuthModal('register')} 
          onShowPricing={() => setActiveTab('pricing')}
        />
        <AuthModal 
          isOpen={!!showAuthModal} 
          type={showAuthModal || 'login'} 
          onClose={() => setShowAuthModal(null)} 
          onSuccess={(userData) => {
            setUser(userData);
            setIsLoggedIn(true);
            setShowAuthModal(null);
          }} 
        />
        {showSettingsModal && user && (
          <SettingsModal 
            user={user} 
            onClose={() => setShowSettingsModal(false)} 
            onUpdate={(updatedUser) => setUser(updatedUser)} 
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col fixed h-full">
        <div className="p-6 border-b border-zinc-100">
          <div className="flex items-center gap-2 text-emerald-600">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">NorteConcursos</h1>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<BookOpen size={20} />} 
            label="Questões" 
            active={activeTab === 'questions'} 
            onClick={() => setActiveTab('questions')} 
          />
          <NavItem 
            icon={<Timer size={20} />} 
            label="Simulados" 
            active={activeTab === 'simulados'} 
            onClick={() => setActiveTab('simulados')} 
          />
          <NavItem 
            icon={<GraduationCap size={20} />} 
            label="Cursos Regionais" 
            active={activeTab === 'courses'} 
            onClick={() => setActiveTab('courses')} 
          />
          <NavItem 
            icon={<FileText size={20} />} 
            label="Materiais PDF" 
            active={activeTab === 'materials'} 
            onClick={() => setActiveTab('materials')} 
          />
          <NavItem 
            icon={<Newspaper size={20} />} 
            label="Notícias & Editais" 
            active={activeTab === 'news'} 
            onClick={() => setActiveTab('news')} 
          />
          <NavItem 
            icon={<BarChart3 size={20} />} 
            label="Estatísticas" 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')} 
          />
          <NavItem 
            icon={<Trophy size={20} />} 
            label="Planos & Assinatura" 
            active={activeTab === 'pricing'} 
            onClick={() => setActiveTab('pricing')} 
          />
          {user?.role === 'admin' && (
            <NavItem 
              icon={<ShieldCheck size={20} className="text-amber-600" />} 
              label="Painel Admin" 
              active={activeTab === 'admin'} 
              onClick={() => setActiveTab('admin')} 
            />
          )}
          <NavItem 
            icon={<Settings size={20} />} 
            label="Visão & Roadmap" 
            active={activeTab === 'roadmap'} 
            onClick={() => setActiveTab('roadmap')} 
          />
        </nav>

        <div className="p-4 border-t border-zinc-100 space-y-2">
          {isLoggedIn ? (
            <motion.button 
              whileHover={{ scale: 1.02, backgroundColor: '#fff1f2' }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-zinc-600 rounded-xl transition-all font-medium"
            >
              <LogOut size={20} /> Sair
            </motion.button>
          ) : (
            <motion.button 
              whileHover={{ scale: 1.02, backgroundColor: '#ecfdf5' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowAuthModal('login')}
              className="w-full flex items-center gap-3 px-4 py-3 text-emerald-600 bg-emerald-50 rounded-xl transition-all font-bold"
            >
              <LogIn size={20} /> Entrar
            </motion.button>
          )}
          <div className="bg-emerald-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-emerald-700 mb-2">
              <BrainCircuit size={18} />
              <span className="text-sm font-semibold">IA Norte</span>
            </div>
            <p className="text-xs text-emerald-600 leading-relaxed">
              Dúvida em alguma questão? Peça uma explicação detalhada para nossa IA.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">
              {activeTab === 'dashboard' && 'Bem-vindo de volta, Estudante'}
              {activeTab === 'questions' && 'Banco de Questões'}
              {activeTab === 'simulados' && 'Simulados Inéditos'}
              {activeTab === 'courses' && 'Cursos Preparatórios'}
              {activeTab === 'materials' && 'Materiais de Estudo'}
              {activeTab === 'news' && 'Notícias & Editais'}
              {activeTab === 'stats' && 'Seu Desempenho'}
              {activeTab === 'pricing' && 'Planos de Assinatura'}
              {activeTab === 'roadmap' && 'Visão Estratégica & Roadmap'}
              {activeTab === 'admin' && 'Painel de Controle Administrativo'}
            </h2>
            <p className="text-zinc-500 text-sm">
              {user ? `Logado como ${user.email} (${user.plan.toUpperCase()})` : 'Acompanhe seu progresso e alcance a aprovação.'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                if (isLoggedIn) {
                  setShowSettingsModal(true);
                } else {
                  setShowAuthModal('login');
                }
              }}
              className="p-2 text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              <Settings size={20} />
            </button>
            <div className="w-10 h-10 rounded-full bg-zinc-200 border-2 border-white shadow-sm overflow-hidden">
              <img src={user?.avatar_url || "https://picsum.photos/seed/user/100/100"} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <StudentDashboard 
                stats={stats} 
                subjects={subjects} 
                onNavigate={(tab) => setActiveTab(tab)} 
              />
            </motion.div>
          )}

          {activeTab === 'questions' && (
            <motion.div key="questions" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <QuestionBank 
                subjects={subjects} 
                bancas={bancas} 
                careers={careers} 
                onAnswered={fetchData} 
                onShowAuth={() => setShowAuthModal('register')}
                onShowPricing={() => setActiveTab('pricing')}
              />
            </motion.div>
          )}

          {activeTab === 'simulados' && (
            <motion.div key="simulados" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <SimuladoView onComplete={fetchData} />
            </motion.div>
          )}

          {activeTab === 'courses' && (
            <motion.div key="courses" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <CoursesView />
            </motion.div>
          )}

          {activeTab === 'materials' && (
            <motion.div key="materials" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <MaterialsView />
            </motion.div>
          )}

          {activeTab === 'news' && (
            <motion.div key="news" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <NewsView />
            </motion.div>
          )}

          {activeTab === 'pricing' && (
            <motion.div key="pricing" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <PricingPage user={user} onUpgrade={() => checkAuth()} />
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div key="stats" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StudentDashboard 
                stats={stats} 
                subjects={subjects} 
                onNavigate={(tab) => setActiveTab(tab)} 
              />
            </motion.div>
          )}

          {activeTab === 'roadmap' && (
            <motion.div key="roadmap" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <RoadmapView />
            </motion.div>
          )}

          {activeTab === 'admin' && (
            <motion.div key="admin" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <AdminDashboard />
            </motion.div>
          )}
        </AnimatePresence>

        <AuthModal 
          isOpen={!!showAuthModal} 
          type={showAuthModal || 'login'} 
          onClose={() => setShowAuthModal(null)} 
          onSuccess={(userData) => {
            setUser(userData);
            setIsLoggedIn(true);
            setShowAuthModal(null);
          }}
        />
      </main>
    </div>
  );
}

function LandingPage({ onLogin, onRegister, onShowPricing }: { onLogin: () => void, onRegister: () => void, onShowPricing: () => void }) {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      {/* Hero Section */}
      <header className="bg-white border-b border-zinc-200 py-6 px-8 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2 text-emerald-600">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">NorteConcursos</h1>
        </div>
        <div className="flex gap-4">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onLogin} 
            className="text-zinc-600 font-medium hover:text-zinc-900 px-4 py-2 rounded-xl transition-colors"
          >
            Entrar
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.05, backgroundColor: '#047857' }}
            whileTap={{ scale: 0.95 }}
            onClick={onRegister} 
            className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20"
          >
            Começar Agora
          </motion.button>
        </div>
      </header>

      <main>
        <section className="py-24 px-8 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-6xl font-black text-zinc-900 mb-6 leading-tight">
              A bússola para sua <span className="text-emerald-600 underline decoration-emerald-200 underline-offset-8">Aprovação</span>
            </h2>
            <p className="text-xl text-zinc-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Plataforma completa com questões organizadas por bancas, carreiras e disciplinas. Inteligência Artificial integrada para tirar todas as suas dúvidas.
            </p>
            <div className="flex justify-center gap-6">
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onRegister} 
                className="bg-zinc-900 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/20"
              >
                Experimentar Grátis
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05, y: -2, backgroundColor: '#f9fafb' }}
                whileTap={{ scale: 0.98 }}
                onClick={onShowPricing} 
                className="bg-white border border-zinc-200 text-zinc-900 px-10 py-4 rounded-2xl font-bold text-lg transition-all"
              >
                Ver Planos
              </motion.button>
            </div>
          </motion.div>
        </section>

        <section className="bg-white py-24 border-y border-zinc-100">
          <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<BrainCircuit className="text-emerald-600" size={32} />}
              title="IA Norte"
              description="Explicações pedagógicas instantâneas para qualquer questão do banco de dados."
            />
            <FeatureCard 
              icon={<Search className="text-blue-600" size={32} />}
              title="Filtros Precisos"
              description="Encontre exatamente o que precisa: por banca (FGV, Cebraspe), carreira ou disciplina."
            />
            <FeatureCard 
              icon={<Trophy className="text-amber-600" size={32} />}
              title="Simulados Inéditos"
              description="Treine com questões que realmente caem nas provas, cronometradas e comentadas."
            />
          </div>
        </section>
      </main>

      <footer className="bg-zinc-900 text-zinc-400 py-12 px-8 text-center">
        <p>© 2026 NorteConcursos. Desenvolvido por Franc D'nis. Todos os direitos reservados.</p>
        <motion.button 
          whileHover={{ letterSpacing: '0.2em', color: '#71717a' }}
          onClick={onLogin}
          className="mt-4 text-[10px] text-zinc-700 transition-all uppercase tracking-widest font-bold"
        >
          Acesso Administrativo
        </motion.button>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="text-center p-8 rounded-3xl bg-zinc-50 border border-zinc-100 hover:border-emerald-200 transition-all">
      <div className="mb-6 flex justify-center">{icon}</div>
      <h3 className="text-xl font-bold text-zinc-900 mb-3">{title}</h3>
      <p className="text-zinc-500 leading-relaxed">{description}</p>
    </div>
  );
}

import { QRCodeSVG } from 'qrcode.react';

function PricingPage({ user, onUpgrade }: { user: User | null, onUpgrade: () => void }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<{ plan: string, amount: number } | null>(null);
  const [pixKey, setPixKey] = useState<string | null>(null);
  const [showPixQR, setShowPixQR] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings/pix')
      .then(res => res.json())
      .then(data => setPixKey(data.pixKey))
      .catch(() => {});
  }, []);

  const plans = [
    {
      id: "free",
      name: "Grátis",
      price: "R$ 0,00",
      amount: 0,
      features: ["5 questões/dia (sem login)", "10 questões/dia (com login)", "Estatísticas básicas"],
      button: "Plano Atual",
      highlight: false,
      disabled: true
    },
    {
      id: "pro",
      name: "Pro",
      price: "R$ 34,90/mês",
      amount: 34.90,
      features: ["Questões ilimitadas", "Todas as disciplinas", "IA Norte ilimitada", "Simulados semanais", "Ranking regional"],
      button: "Assinar Pro",
      highlight: true,
      disabled: user?.plan === 'pro' || user?.plan === 'elite'
    },
    {
      id: "elite",
      name: "Elite",
      price: "R$ 59,90/mês",
      amount: 59.90,
      features: ["Tudo do Pro", "Mentoria mensal", "Grupo VIP WhatsApp", "Todos os materiais PDF", "Acesso a videoaulas"],
      button: "Seja Elite",
      highlight: false,
      disabled: user?.plan === 'elite'
    }
  ];

  const handlePayment = async (method: 'pix' | 'card') => {
    if (!showPaymentModal) return;
    
    if (method === 'pix' && pixKey) {
      setShowPixQR(true);
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/payments/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          amount: showPaymentModal.amount, 
          method, 
          plan: showPaymentModal.plan 
        })
      });
      if (res.ok) {
        onUpgrade();
        setShowPaymentModal(null);
        setShowPixQR(false);
        alert("Pagamento aprovado! Seu plano foi atualizado.");
      }
    } catch (error) {
      alert("Erro ao processar pagamento.");
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmPixPayment = async () => {
    if (!showPaymentModal) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/payments/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          amount: showPaymentModal.amount, 
          method: 'pix', 
          plan: showPaymentModal.plan 
        })
      });
      if (res.ok) {
        onUpgrade();
        setShowPaymentModal(null);
        setShowPixQR(false);
        alert("Pagamento via PIX confirmado! Seu plano foi atualizado.");
      }
    } catch (error) {
      alert("Erro ao processar pagamento.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-black text-zinc-900 mb-4">Escolha seu Plano</h2>
        <p className="text-zinc-500">Invista no seu futuro e acelere sua aprovação.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, idx) => (
          <div key={idx} className={`p-8 rounded-3xl border ${plan.highlight ? 'border-emerald-500 bg-emerald-50/30 ring-4 ring-emerald-500/10' : 'border-zinc-200 bg-white'} flex flex-col`}>
            <h3 className="text-xl font-bold text-zinc-900 mb-2">{plan.name}</h3>
            <div className="text-3xl font-black text-emerald-600 mb-6">{plan.price}</div>
            <ul className="space-y-4 mb-10 flex-1">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-zinc-600 text-sm">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  {f}
                </li>
              ))}
            </ul>
            <button 
              disabled={plan.disabled}
              onClick={() => setShowPaymentModal({ plan: plan.id, amount: plan.amount })}
              className={`w-full py-4 rounded-2xl font-bold transition-all ${
                plan.disabled ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' :
                plan.highlight ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              {user?.plan === plan.id ? 'Plano Atual' : plan.button}
            </button>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
            >
              <h3 className="text-2xl font-bold text-zinc-900 mb-2">Finalizar Assinatura</h3>
              <p className="text-zinc-500 mb-8">Selecione a forma de pagamento para liberar seu acesso.</p>
              
              {showPixQR ? (
                <div className="space-y-6 text-center">
                  <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-200 inline-block">
                    <QRCodeSVG value={pixKey || ''} size={200} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 mb-1">Chave PIX:</p>
                    <p className="text-xs font-mono bg-zinc-100 p-2 rounded-lg text-zinc-600 break-all">{pixKey}</p>
                  </div>
                  <p className="text-xs text-zinc-500">Escaneie o QR Code ou copie a chave PIX acima para realizar o pagamento no seu app do banco.</p>
                  <button 
                    onClick={confirmPixPayment}
                    disabled={isProcessing}
                    className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50"
                  >
                    {isProcessing ? 'Confirmando...' : 'Já realizei o pagamento'}
                  </button>
                  <button 
                    onClick={() => setShowPixQR(false)}
                    className="w-full text-zinc-400 font-medium hover:text-zinc-600 transition-colors"
                  >
                    Voltar
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <button 
                    onClick={() => handlePayment('pix')}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-zinc-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-200">
                        <Wallet size={24} />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-zinc-900">PIX</p>
                        <p className="text-xs text-zinc-500">Liberação instantânea</p>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-zinc-300 group-hover:text-emerald-500" />
                  </button>

                  <button 
                    onClick={() => handlePayment('card')}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-zinc-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-200">
                        <CreditCard size={24} />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-zinc-900">Cartão de Crédito</p>
                        <p className="text-xs text-zinc-500">Até 12x sem juros</p>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-zinc-300 group-hover:text-emerald-500" />
                  </button>
                </div>
              )}

              {!showPixQR && (
                <button 
                  onClick={() => setShowPaymentModal(null)}
                  className="w-full mt-8 text-zinc-400 font-medium hover:text-zinc-600 transition-colors"
                >
                  Cancelar
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <motion.button 
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        active 
          ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-sm' 
          : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </motion.button>
  );
}

function StatCard({ title, value, icon, color, percentage }: { title: string, value: number, icon: React.ReactNode, color: string, percentage?: number }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 flex items-start justify-between">
      <div>
        <p className="text-zinc-500 text-sm font-medium mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <h4 className="text-3xl font-bold text-zinc-900">{value}</h4>
          {percentage !== undefined && (
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {percentage}%
            </span>
          )}
        </div>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
    </div>
  );
}

function QuestionBank({ subjects, bancas, careers, onAnswered, onShowAuth, onShowPricing }: { subjects: Subject[], bancas: Banca[], careers: Career[], onAnswered: () => void, onShowAuth: () => void, onShowPricing: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [usageError, setUsageError] = useState<{ limit: number, needsAuth: boolean, needsUpgrade: boolean } | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState<'individual' | 'list'>('individual');
  
  const [filters, setFilters] = useState({
    subjectId: '',
    bancaId: '',
    careerId: '',
    difficulty: '',
    yearStart: '',
    yearEnd: '',
    search: ''
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchQuestions = async () => {
    setLoading(true);
    setUsageError(null);
    const params = new URLSearchParams();
    if (filters.subjectId) params.append('subjectId', filters.subjectId);
    if (filters.bancaId) params.append('bancaId', filters.bancaId);
    if (filters.careerId) params.append('careerId', filters.careerId);
    if (filters.difficulty) params.append('difficulty', filters.difficulty);
    if (filters.yearStart) params.append('yearStart', filters.yearStart);
    if (filters.yearEnd) params.append('yearEnd', filters.yearEnd);
    if (debouncedSearch) params.append('search', debouncedSearch);
    
    const url = `/api/questions?${params.toString()}`;
    const res = await fetch(url);
    if (res.ok) {
      setQuestions(await res.json());
      setCurrentIdx(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setAiExplanation(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQuestions();
  }, [filters.subjectId, filters.bancaId, filters.careerId, filters.difficulty, filters.yearStart, filters.yearEnd, debouncedSearch]);

  const handleAnswer = async () => {
    if (selectedOption === null || isAnswered) return;
    
    const question = questions[currentIdx];
    const isCorrect = selectedOption === question.correct_option;
    
    try {
      const res = await fetch('/api/answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: question.id, isCorrect })
      });
      
      if (res.ok) {
        setIsAnswered(true);
        onAnswered();
        // Update the question in the list to mark it as answered
        setQuestions(prev => prev.map((q, i) => 
          i === currentIdx ? { ...q, is_answered: true } : q
        ));
      } else if (res.status === 403) {
        const errorData = await res.json();
        setUsageError(errorData);
      }
    } catch (error) {
      console.error("Error submitting answer");
    }
  };

  const askAi = async (q?: Question) => {
    const question = q || questions[currentIdx];
    if (!question) return;
    
    setAiLoading(true);
    try {
      const prompt = `Explique detalhadamente por que a alternativa correta para a seguinte questão de concurso é "${question.options[question.correct_option]}". 
      Questão: ${question.text}
      Alternativas: ${question.options.join(', ')}
      Forneça uma explicação pedagógica e clara em português.`;
      
      const result = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{ parts: [{ text: prompt }] }]
      });
      setAiExplanation(result.text || "Não foi possível gerar uma explicação no momento.");
    } catch (error) {
      console.error("AI Error:", error);
      setAiExplanation("Erro ao conectar com a IA.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>;

  const currentQuestion = questions[currentIdx];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Filters Section */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        <div className="p-4 bg-zinc-50 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-zinc-900 font-bold">
              <Filter size={18} className="text-emerald-600" />
              Filtros de Busca
            </div>
            <div className="h-4 w-px bg-zinc-200 mx-2"></div>
            <div className="flex bg-zinc-200/50 p-1 rounded-lg">
              <button 
                onClick={() => setViewMode('individual')}
                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${viewMode === 'individual' ? 'bg-white text-emerald-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
              >
                Individual
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-emerald-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
              >
                Lista
              </button>
            </div>
          </div>
          <button 
            onClick={() => setFilters({ subjectId: '', bancaId: '', careerId: '', difficulty: '', yearStart: '', yearEnd: '', search: '' })}
            className="text-xs font-bold text-zinc-400 hover:text-rose-500 transition-colors uppercase tracking-wider"
          >
            Limpar Tudo
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text"
              placeholder="Pesquisar por texto na questão..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-12 pr-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Disciplina</label>
            <select 
              value={filters.subjectId}
              onChange={(e) => setFilters({ ...filters, subjectId: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all appearance-none cursor-pointer"
            >
              <option value="">Todas</option>
              {(subjects || []).sort((a, b) => a.name.localeCompare(b.name)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Banca</label>
            <select 
              value={filters.bancaId}
              onChange={(e) => setFilters({ ...filters, bancaId: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all appearance-none cursor-pointer"
            >
              <option value="">Todas</option>
              {(bancas || []).sort((a, b) => a.name.localeCompare(b.name)).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Carreira</label>
            <select 
              value={filters.careerId}
              onChange={(e) => setFilters({ ...filters, careerId: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all appearance-none cursor-pointer"
            >
              <option value="">Todas</option>
              {(careers || []).sort((a, b) => a.name.localeCompare(b.name)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Dificuldade</label>
            <select 
              value={filters.difficulty}
              onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all appearance-none cursor-pointer"
            >
              <option value="">Todas</option>
              <option value="Fácil">Fácil</option>
              <option value="Médio">Médio</option>
              <option value="Difícil">Difícil</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Ano Início</label>
            <input 
              type="number"
              placeholder="Ex: 2020"
              value={filters.yearStart}
              onChange={(e) => setFilters({ ...filters, yearStart: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Ano Fim</label>
            <input 
              type="number"
              placeholder="Ex: 2024"
              value={filters.yearEnd}
              onChange={(e) => setFilters({ ...filters, yearEnd: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
            />
          </div>
        </div>
      </div>
    </div>

      <AnimatePresence>
        {usageError && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-rose-50 border-2 border-rose-200 p-8 rounded-3xl text-center space-y-4 mb-8"
          >
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
              <AlertTriangle size={32} />
            </div>
            <h4 className="text-xl font-bold text-rose-900">Limite Diário Atingido</h4>
            <p className="text-rose-700 max-w-md mx-auto">
              {usageError.needsAuth 
                ? `Você atingiu o limite de ${usageError.limit} questões para usuários não cadastrados. Crie sua conta para resolver até 10 questões por dia.`
                : `Você atingiu o limite de ${usageError.limit} questões do plano gratuito. Assine um plano Pro ou Elite para acesso ilimitado.`}
            </p>
            <div className="flex justify-center gap-4 pt-4">
              {usageError.needsAuth ? (
                <button onClick={onShowAuth} className="bg-rose-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-rose-700 transition-all">Criar Conta Grátis</button>
              ) : (
                <button onClick={onShowPricing} className="bg-rose-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-rose-700 transition-all">Ver Planos Ilimitados</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {questions.length > 0 ? (
        viewMode === 'individual' ? (
          <motion.div 
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl border border-zinc-200 overflow-hidden"
          >
            <div className="p-6 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
                  {currentQuestion.subject_name}
                </span>
                <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
                  currentQuestion.difficulty === 'Fácil' ? 'bg-blue-100 text-blue-700' :
                  currentQuestion.difficulty === 'Médio' ? 'bg-amber-100 text-amber-700' :
                  'bg-rose-100 text-rose-700'
                }`}>
                  {currentQuestion.difficulty}
                </span>
                {currentQuestion.year && (
                  <span className="px-3 py-1 bg-zinc-100 text-zinc-600 text-xs font-bold rounded-full uppercase tracking-wider">
                    {currentQuestion.year}
                  </span>
                )}
              </div>
              <span className="text-zinc-400 text-xs font-medium">ID: #{currentQuestion.id}</span>
            </div>

            <div className="p-8">
              <p className="text-lg text-zinc-800 font-medium leading-relaxed mb-8">
                {currentQuestion.text}
              </p>
              
              {currentQuestion.image_url && (
                <div className="mb-8 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50 flex justify-center p-4">
                  <img src={currentQuestion.image_url} alt="Imagem da questão" className="max-w-full h-auto rounded-xl shadow-sm" />
                </div>
              )}

              <div className="space-y-3">
                {currentQuestion.options.map((option, idx) => {
                  const isCorrect = idx === currentQuestion.correct_option;
                  const isSelected = selectedOption === idx;
                  
                  let variantClass = "border-zinc-200 hover:border-emerald-500 hover:bg-emerald-50/30";
                  if (isAnswered) {
                    if (isCorrect) variantClass = "border-emerald-500 bg-emerald-50 text-emerald-700";
                    else if (isSelected) variantClass = "border-rose-500 bg-rose-50 text-rose-700";
                    else variantClass = "border-zinc-100 opacity-60";
                  } else if (isSelected) {
                    variantClass = "border-emerald-500 bg-emerald-50/50";
                  }

                  return (
                    <button
                      key={idx}
                      disabled={isAnswered}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 group ${variantClass}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                        isSelected ? 'bg-emerald-500 text-white' : 'bg-zinc-100 text-zinc-500 group-hover:bg-emerald-100 group-hover:text-emerald-600'
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </div>
                      <span className="text-sm font-medium">{option}</span>
                      {isAnswered && isCorrect && <CheckCircle2 className="ml-auto text-emerald-500" size={20} />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="ml-auto text-rose-500" size={20} />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between">
                <div className="flex gap-4">
                  {!isAnswered ? (
                    <button 
                      onClick={handleAnswer}
                      disabled={selectedOption === null}
                      className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20"
                    >
                      Responder
                    </button>
                  ) : (
                    <button 
                      onClick={() => {
                        if (currentIdx < questions.length - 1) {
                          setCurrentIdx(currentIdx + 1);
                          setSelectedOption(null);
                          setIsAnswered(false);
                          setAiExplanation(null);
                        } else {
                          fetchQuestions();
                        }
                      }}
                      className="bg-zinc-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-zinc-800 transition-all"
                    >
                      Próxima Questão
                    </button>
                  )}
                  
                  {(isAnswered || currentQuestion.is_answered) && (
                    <button 
                      onClick={() => askAi()}
                      disabled={aiLoading}
                      className="flex items-center gap-2 text-emerald-600 font-bold px-4 hover:bg-emerald-50 rounded-xl transition-all disabled:opacity-50"
                    >
                      {aiLoading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600"></div>
                      ) : (
                        <BrainCircuit size={20} />
                      )}
                      Explicação IA
                    </button>
                  )}
                </div>
              </div>

              <AnimatePresence>
                {aiExplanation && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-8 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-900"
                  >
                    <div className="flex items-center gap-2 mb-4 text-emerald-700">
                      <BrainCircuit size={20} />
                      <h4 className="font-bold">Explicação da IA Norte</h4>
                    </div>
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {aiExplanation}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white rounded-2xl border border-zinc-200 p-6 hover:border-emerald-500 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-zinc-100 text-zinc-500 text-[10px] font-bold rounded uppercase">
                      {q.subject_name}
                    </span>
                    {q.year && (
                      <span className="px-2 py-0.5 bg-zinc-100 text-zinc-500 text-[10px] font-bold rounded uppercase">
                        {q.year}
                      </span>
                    )}
                    {q.is_answered && (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-[10px] font-bold rounded uppercase flex items-center gap-1">
                        <CheckCircle2 size={10} /> Respondida
                      </span>
                    )}
                  </div>
                  <span className="text-zinc-400 text-[10px] font-medium">#{q.id}</span>
                </div>
                <p className="text-zinc-800 font-medium text-sm line-clamp-3 mb-4">
                  {q.image_url && <span className="inline-block mr-2 text-purple-600 font-bold"><Upload size={14} className="inline" /> [IMAGEM ANEXADA]</span>}
                  {q.text}
                </p>
                <div className="flex justify-between items-center">
                  <button 
                    onClick={() => {
                      setCurrentIdx(idx);
                      setViewMode('individual');
                      setIsAnswered(q.is_answered || false);
                    }}
                    className="text-emerald-600 text-xs font-bold hover:underline"
                  >
                    Ver Questão Completa
                  </button>
                  {q.is_answered && (
                    <button 
                      onClick={() => {
                        setCurrentIdx(idx);
                        setViewMode('individual');
                        setIsAnswered(true);
                        askAi(q);
                      }}
                      className="flex items-center gap-1.5 text-zinc-900 bg-zinc-100 hover:bg-emerald-100 hover:text-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                    >
                      <BrainCircuit size={14} /> Explicar com IA
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-zinc-200 p-20 text-center">
          <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400 mx-auto mb-6">
            <Search size={40} />
          </div>
          <h3 className="text-xl font-bold text-zinc-900 mb-2">Nenhuma questão encontrada</h3>
          <p className="text-zinc-500 max-w-sm mx-auto mb-8">
            Tente ajustar seus filtros ou pesquisar por outro termo para encontrar o que procura.
          </p>
          <button 
            onClick={() => setFilters({ subjectId: '', bancaId: '', careerId: '', search: '' })}
            className="text-emerald-600 font-bold hover:underline"
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </div>
  );
}

function SimuladoView({ onComplete }: { onComplete: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [simuladoType, setSimuladoType] = useState<'random' | 'edital' | 'personalized'>('random');

  const startSimulado = async () => {
    const endpoint = simuladoType === 'personalized' ? '/api/simulado/personalized' : '/api/simulado';
    const res = await fetch(endpoint);
    if (res.ok) {
      setQuestions(await res.json());
      setIsStarted(true);
      setIsFinished(false);
      setCurrentIdx(0);
      setAnswers({});
      setTimeLeft(600);
    } else {
      alert("Erro ao gerar simulado. Verifique se você está logado para o simulado personalizado.");
    }
  };

  useEffect(() => {
    let timer: any;
    if (isStarted && !isFinished && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && isStarted && !isFinished) {
      finishSimulado();
    }
    return () => clearInterval(timer);
  }, [isStarted, isFinished, timeLeft]);

  const finishSimulado = async () => {
    setIsFinished(true);
    // Submit all answers
    for (const q of questions) {
      const answer = answers[q.id];
      if (answer !== undefined) {
        await fetch('/api/answers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId: q.id, isCorrect: answer === q.correct_option })
        });
      }
    }
    onComplete();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isStarted) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div 
            onClick={() => setSimuladoType('random')}
            className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${
              simuladoType === 'random' ? 'border-emerald-500 bg-emerald-50/50' : 'border-zinc-200 bg-white hover:border-zinc-300'
            }`}
          >
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
              <Timer size={20} />
            </div>
            <h4 className="text-lg font-bold text-zinc-900 mb-2">Simulado Rápido</h4>
            <p className="text-zinc-500 text-xs leading-relaxed">
              10 questões aleatórias de todas as disciplinas.
            </p>
          </div>

          <div 
            onClick={() => setSimuladoType('edital')}
            className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${
              simuladoType === 'edital' ? 'border-emerald-500 bg-emerald-50/50' : 'border-zinc-200 bg-white hover:border-zinc-300'
            }`}
          >
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
              <FileText size={20} />
            </div>
            <h4 className="text-lg font-bold text-zinc-900 mb-2">Por Edital</h4>
            <p className="text-zinc-500 text-xs leading-relaxed">
              Questões distribuídas conforme o edital de concursos.
            </p>
          </div>

          <div 
            onClick={() => setSimuladoType('personalized')}
            className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${
              simuladoType === 'personalized' ? 'border-emerald-500 bg-emerald-50/50' : 'border-zinc-200 bg-white hover:border-zinc-300'
            }`}
          >
            <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mb-4">
              <AlertTriangle size={20} />
            </div>
            <h4 className="text-lg font-bold text-zinc-900 mb-2">Foco no Erro</h4>
            <p className="text-zinc-500 text-xs leading-relaxed">
              Personalizado com as matérias e bancas que você mais erra.
            </p>
          </div>
        </div>

        <div className="bg-white p-10 rounded-3xl border border-zinc-200 text-center">
          <h3 className="text-2xl font-bold text-zinc-900 mb-4">Pronto para começar?</h3>
          <p className="text-zinc-500 mb-8 max-w-md mx-auto">
            Você terá 10 minutos para concluir o simulado. Seu progresso será salvo ao final.
          </p>
          <button 
            onClick={startSimulado}
            className="bg-emerald-600 text-white font-bold py-4 px-12 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20"
          >
            Iniciar Agora
          </button>
        </div>
      </div>
    );
  }

  if (isFinished) {
    const correctCount = questions.reduce((acc, q) => acc + (answers[q.id] === q.correct_option ? 1 : 0), 0);
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-zinc-200 p-8 text-center">
        <Trophy className="mx-auto text-amber-500 mb-6" size={64} />
        <h3 className="text-2xl font-bold text-zinc-900 mb-2">Simulado Concluído!</h3>
        <p className="text-zinc-500 mb-8">Confira seu desempenho abaixo:</p>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-emerald-50 rounded-xl">
            <p className="text-emerald-600 text-sm font-bold uppercase">Acertos</p>
            <p className="text-3xl font-bold text-emerald-700">{correctCount}</p>
          </div>
          <div className="p-4 bg-rose-50 rounded-xl">
            <p className="text-rose-600 text-sm font-bold uppercase">Erros</p>
            <p className="text-3xl font-bold text-rose-700">{questions.length - correctCount}</p>
          </div>
        </div>

        <button 
          onClick={() => setIsStarted(false)}
          className="w-full bg-zinc-900 text-white font-bold py-4 rounded-xl hover:bg-zinc-800 transition-all"
        >
          Voltar ao Início
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-zinc-200">
        <div className="flex items-center gap-4">
          <span className="font-bold text-zinc-900">Questão {currentIdx + 1} de {questions.length}</span>
          <div className="w-48 h-2 bg-zinc-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
          </div>
        </div>
        <div className={`flex items-center gap-2 font-mono font-bold ${timeLeft < 60 ? 'text-rose-600 animate-pulse' : 'text-zinc-600'}`}>
          <Timer size={20} />
          {formatTime(timeLeft)}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-8">
        <p className="text-lg text-zinc-800 font-medium mb-8">{currentQuestion?.text}</p>
        <div className="space-y-3">
          {currentQuestion?.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => setAnswers({ ...answers, [currentQuestion.id]: idx })}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                answers[currentQuestion.id] === idx ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-100 hover:border-zinc-200'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                answers[currentQuestion.id] === idx ? 'bg-emerald-500 text-white' : 'bg-zinc-100 text-zinc-500'
              }`}>
                {String.fromCharCode(65 + idx)}
              </div>
              <span className="text-sm font-medium">{option}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 flex justify-between">
          <button 
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(currentIdx - 1)}
            className="px-6 py-2 text-zinc-500 font-bold disabled:opacity-30"
          >
            Anterior
          </button>
          {currentIdx < questions.length - 1 ? (
            <button 
              onClick={() => setCurrentIdx(currentIdx + 1)}
              className="bg-zinc-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-zinc-800 transition-all"
            >
              Próxima
            </button>
          ) : (
            <button 
              onClick={finishSimulado}
              className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-emerald-700 transition-all"
            >
              Finalizar Simulado
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CoursesView() {
  const courses = [
    { id: 1, title: "PM Acre - Soldado Combatente", price: "R$ 147,00", students: 1240, image: "https://picsum.photos/seed/pmac/400/200" },
    { id: 2, title: "TJ Acre - Técnico Judiciário", price: "R$ 197,00", students: 850, image: "https://picsum.photos/seed/tjac/400/200" },
    { id: 3, title: "Prefeitura de Rio Branco - Administrativo", price: "R$ 97,00", students: 2100, image: "https://picsum.photos/seed/rb/400/200" },
    { id: 4, title: "Saúde Acre - Diversos Cargos", price: "R$ 127,00", students: 560, image: "https://picsum.photos/seed/saude/400/200" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {courses.map(course => (
        <div key={course.id} className="bg-white rounded-2xl border border-zinc-200 overflow-hidden group hover:shadow-xl transition-all">
          <div className="h-40 overflow-hidden">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
          </div>
          <div className="p-6">
            <h3 className="text-lg font-bold text-zinc-900 mb-2">{course.title}</h3>
            <div className="flex items-center gap-4 text-sm text-zinc-500 mb-6">
              <span className="flex items-center gap-1"><GraduationCap size={16} /> {course.students} alunos</span>
              <span className="flex items-center gap-1"><CheckCircle2 size={16} /> Acesso Vitalício</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-emerald-600">{course.price}</span>
              <button className="bg-zinc-900 text-white font-bold py-2 px-6 rounded-lg hover:bg-zinc-800 transition-all">
                Ver Curso
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MaterialsView() {
  const materials = [
    { id: 1, title: "Resumo de Direito Administrativo (Acre)", type: "PDF", price: "R$ 19,90" },
    { id: 2, title: "1000 Questões Comentadas - Português", type: "PDF", price: "R$ 29,90" },
    { id: 3, title: "Vade Mecum Regional - Legislação Acre", type: "PDF", price: "R$ 39,90" },
    { id: 4, title: "Raciocínio Lógico para Iniciantes", type: "PDF", price: "R$ 14,90" },
  ];

  return (
    <div className="space-y-4">
      {materials.map(material => (
        <div key={material.id} className="bg-white p-6 rounded-2xl border border-zinc-200 flex items-center justify-between hover:border-emerald-500 transition-all">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
              <FileText size={24} />
            </div>
            <div>
              <h4 className="font-bold text-zinc-900">{material.title}</h4>
              <p className="text-sm text-zinc-500">{material.type} • Material Digital</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <span className="font-bold text-zinc-900">{material.price}</span>
            <button className="flex items-center gap-2 bg-zinc-100 text-zinc-900 font-bold py-2 px-4 rounded-lg hover:bg-zinc-200 transition-all">
              <Download size={18} /> Comprar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function NewsView() {
  const news = [
    { id: 1, title: "Edital PM Acre: 500 vagas confirmadas para 2026", date: "Há 2 horas", category: "Edital" },
    { id: 2, title: "TJ Acre anuncia novo concurso para nível médio e superior", date: "Há 5 horas", category: "Notícia" },
    { id: 3, title: "Prefeitura de Rio Branco prorroga inscrições para área da saúde", date: "Ontem", category: "Aviso" },
    { id: 4, title: "Dicas de Estudo: Como organizar seu cronograma regional", date: "Há 2 dias", category: "Dicas" },
  ];

  return (
    <div className="space-y-6">
      {news.map(item => (
        <div key={item.id} className="bg-white p-6 rounded-2xl border border-zinc-200 hover:shadow-md transition-all cursor-pointer group">
          <div className="flex justify-between items-start mb-4">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
              {item.category}
            </span>
            <span className="text-xs text-zinc-400">{item.date}</span>
          </div>
          <h3 className="text-lg font-bold text-zinc-900 group-hover:text-emerald-600 transition-colors mb-2">
            {item.title}
          </h3>
          <p className="text-zinc-500 text-sm">
            Confira todos os detalhes sobre as vagas, salários e conteúdo programático para este certame...
          </p>
          <div className="mt-4 flex items-center text-emerald-600 text-sm font-bold">
            Ler notícia completa <ArrowRight size={16} className="ml-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function RoadmapView() {
  const roadmap = [
    {
      title: "Fase 1: Expansão de Conteúdo (Atual)",
      description: "Importação de provas antigas e estruturação de dados. Meta: 30 mil questões.",
      status: "Em andamento",
      icon: <BookOpen className="text-blue-500" />,
      items: ["Importação FGV, FCC, CEBRASPE", "Foco em concursos do Acre (PM, TJ, Saúde)", "Materiais em PDF"]
    },
    {
      title: "Fase 2: Inteligência Artificial & Escala",
      description: "Uso de IA para gerar variações de questões e explicações automáticas. Meta: 60 mil questões.",
      status: "Próximo",
      icon: <BrainCircuit className="text-purple-500" />,
      items: ["Gerador de variações via IA", "Simulados adaptativos", "Recomendação estilo Netflix"]
    },
    {
      title: "Fase 3: Ecossistema Colaborativo",
      description: "Sistema de contribuição de professores e alunos. Meta: 100 mil+ questões.",
      status: "Futuro",
      icon: <Trophy className="text-amber-500" />,
      items: ["Marketplace de professores", "Ranking regional", "Streaming de videoaulas"]
    }
  ];

  const architecture = [
    { name: "Frontend", tech: "React + Tailwind", desc: "Interface fluida e personalizada para o aluno." },
    { name: "Backend", tech: "Node.js (Express) + Supabase", desc: "API robusta para controle de questões e simulados." },
    { name: "Database", tech: "PostgreSQL + Redis", desc: "Dados estruturados e cache de alta performance." },
    { name: "Storage", tech: "Cloudflare / AWS", desc: "Streaming rápido de aulas e materiais." }
  ];

  return (
    <div className="space-y-12">
      <section className="bg-emerald-900 text-white p-10 rounded-3xl overflow-hidden relative">
        <div className="relative z-10">
          <h3 className="text-3xl font-bold mb-4 italic serif">A "Netflix dos Concursos" do Norte</h3>
          <p className="text-emerald-100 max-w-2xl text-lg leading-relaxed">
            Nossa visão é transformar a preparação para concursos em uma experiência imersiva, personalizada e acessível. 
            Estamos construindo a maior plataforma regional do Brasil, unindo tecnologia de ponta e conteúdo focado.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-800 rounded-full -mr-20 -mt-20 opacity-50 blur-3xl"></div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {roadmap.map((phase, idx) => (
          <div key={idx} className="bg-white p-8 rounded-2xl border border-zinc-200 hover:shadow-xl transition-all">
            <div className="w-12 h-12 bg-zinc-50 rounded-xl flex items-center justify-center mb-6">
              {phase.icon}
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md mb-4 inline-block ${
              phase.status === 'Em andamento' ? 'bg-blue-100 text-blue-700' : 
              phase.status === 'Próximo' ? 'bg-purple-100 text-purple-700' : 'bg-zinc-100 text-zinc-500'
            }`}>
              {phase.status}
            </span>
            <h4 className="text-xl font-bold text-zinc-900 mb-2">{phase.title}</h4>
            <p className="text-zinc-500 text-sm mb-6 leading-relaxed">{phase.description}</p>
            <ul className="space-y-3">
              {phase.items.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-zinc-700">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section className="bg-zinc-900 text-white p-10 rounded-3xl">
        <h3 className="text-2xl font-bold mb-8">Arquitetura de Alta Performance</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {architecture.map((tech, idx) => (
            <div key={idx} className="space-y-2">
              <h4 className="text-emerald-400 font-bold uppercase tracking-wider text-xs">{tech.name}</h4>
              <p className="text-lg font-bold">{tech.tech}</p>
              <p className="text-zinc-400 text-sm leading-relaxed">{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-white p-10 rounded-3xl border border-zinc-200">
        <h3 className="text-2xl font-bold text-zinc-900 mb-6">Estratégia de Escala (100k Questões)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold shrink-0">1</div>
              <div>
                <h5 className="font-bold text-zinc-900">Importação Automatizada</h5>
                <p className="text-sm text-zinc-500">Scripts em Python (pdfplumber + regex) para extrair questões de provas antigas de todas as bancas.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold shrink-0">2</div>
              <div>
                <h5 className="font-bold text-zinc-900">Variações via IA</h5>
                <p className="text-sm text-zinc-500">Uso de LLMs para transformar 10 mil questões base em 40 mil variações inéditas, mudando enunciados e alternativas.</p>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold shrink-0">3</div>
              <div>
                <h5 className="font-bold text-zinc-900">Simulados Inteligentes</h5>
                <p className="text-sm text-zinc-500">Algoritmos que geram provas baseadas no edital real ou adaptativas ao desempenho do aluno.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold shrink-0">4</div>
              <div>
                <h5 className="font-bold text-zinc-900">Sistema de Recomendação</h5>
                <p className="text-sm text-zinc-500">Motor de sugestão que indica os temas que o aluno mais precisa estudar com base no seu histórico de erros.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthModal({ isOpen, type, onClose, onSuccess }: { isOpen: boolean, type: 'login' | 'register', onClose: () => void, onSuccess: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const endpoint = type === 'login' ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        onSuccess(data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Erro na conexão');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-zinc-400 hover:text-zinc-600">
          <XCircle size={24} />
        </button>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            {type === 'login' ? <LogIn size={32} /> : <UserPlus size={32} />}
          </div>
          <h3 className="text-2xl font-bold text-zinc-900">{type === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}</h3>
          <p className="text-zinc-500 text-sm mt-1">Acesse a melhor plataforma de concursos do Norte.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-1">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
              placeholder="exemplo@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-1">Senha</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-rose-600 text-sm font-medium">{error}</p>}
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : (type === 'login' ? 'Entrar' : 'Cadastrar')}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}

function SettingsModal({ user, onClose, onUpdate }: { user: User, onClose: () => void, onUpdate: (user: User) => void }) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar_url: avatarUrl, password: password || undefined })
      });
      const data = await res.json();
      if (res.ok) {
        onUpdate(data);
        setSuccess('Perfil atualizado com sucesso!');
        setPassword('');
      } else {
        setError(data.error || 'Erro ao atualizar perfil');
      }
    } catch (err) {
      setError('Erro na conexão');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-zinc-400 hover:text-zinc-600">
          <XCircle size={24} />
        </button>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Settings size={32} />
          </div>
          <h3 className="text-2xl font-bold text-zinc-900">Configurações</h3>
          <p className="text-zinc-500 text-sm mt-1">Atualize seu perfil e senha.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-1">URL da Foto de Perfil</label>
            <input 
              type="url" 
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
              placeholder="https://exemplo.com/foto.jpg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-1">Nova Senha (opcional)</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-rose-600 text-sm font-medium">{error}</p>}
          {success && <p className="text-emerald-600 text-sm font-medium">{success}</p>}
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            type="submit"
            className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? 'Salvando...' : 'Salvar Alterações'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}

function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Exam Upload States
  const [examFile, setExamFile] = useState<File | null>(null);
  const [answerKeyFile, setAnswerKeyFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState('');
  const [extractedQuestions, setExtractedQuestions] = useState<any[]>([]);
  const [examMetadata, setExamMetadata] = useState<any>(null);
  const [uploadStatus, setUploadStatus] = useState<{ success?: boolean, message?: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // User Management States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userFormData, setUserFormData] = useState({ email: '', password: '', role: 'user', plan: 'free' });
  const [isUserSaving, setIsUserSaving] = useState(false);

  // Financial States
  const [pixKey, setPixKey] = useState('');
  const [isPixSaving, setIsPixSaving] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [uRes, pRes, sRes, pixRes, examsRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/payments'),
        fetch('/api/admin/stats'),
        fetch('/api/admin/settings/pix'),
        fetch('/api/admin/exams')
      ]);
      
      if (uRes.ok) setUsers(await uRes.json());
      if (pRes.ok) setPayments(await pRes.json());
      if (sRes.ok) setStats(await sRes.json());
      if (examsRes.ok) setExams(await examsRes.json());
      
      if (pixRes.ok) {
        const pixData = await pixRes.json();
        setPixKey(pixData.pixKey || '');
      }
    } catch (error) {
      console.error("Admin fetch failed");
    } finally {
      setLoading(false);
    }
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
  };

  const processExamFiles = async () => {
    if (!examFile) {
      setUploadStatus({ success: false, message: "Selecione o arquivo da prova." });
      return;
    }

    setUploading(true);
    setUploadStep('Lendo arquivos...');
    setUploadStatus(null);
    setExtractedQuestions([]);

    try {
      const examBase64 = await readFileAsBase64(examFile);
      let answerKeyBase64 = null;
      if (answerKeyFile) {
        answerKeyBase64 = await readFileAsBase64(answerKeyFile);
      }

      setUploadStep('Analisando documento(s) com Inteligência Artificial...');

      // 2. Call Gemini to extract questions
      const prompt = `Analise este documento (prova de concurso, ex: Polícia Federal) e extraia TODAS as questões presentes (pode haver até 120 questões). NÃO PULE NENHUMA.
      ${answerKeyFile ? 'ATENÇÃO: Um segundo arquivo contendo o GABARITO foi fornecido. Use-o OBRIGATORIAMENTE para definir a alternativa correta (correct_option).' : 'Resolva as questões para encontrar a alternativa correta.'}
      
      Primeiro, extraia os metadados gerais da prova (examMetadata):
      - title: Título da prova (ex: "Prova Polícia Federal 2025 - Agente")
      - banca: Banca organizadora (ex: Cebraspe, FGV)
      - career: Carreira/Órgão (ex: Polícia Federal)
      - year: Ano da prova (ex: 2025)

      Para cada questão, identifique:
      - Texto da questão (enunciado completo). Se houver imagens, tabelas ou gráficos que não podem ser lidos, insira a tag [IMAGEM/TABELA AQUI] no texto da questão.
      - Alternativas (array de strings). Se for estilo Cebraspe (Certo/Errado), as alternativas devem ser obrigatoriamente ["Certo", "Errado"].
      - Índice da alternativa correta (0 a 4). (0 para Certo, 1 para Errado no caso Cebraspe).
      - Disciplina (Identifique a disciplina correta, ex: Língua Portuguesa, Informática, Contabilidade, Estatística, Raciocínio Lógico, Direito Penal, Direito Administrativo, Direito Constitucional, Legislação Especial, etc).
      - Banca (ex: Cebraspe, FGV, FCC).
      - Carreira/Órgão (ex: Polícia Federal, Policial).
      - Ano (ex: 2025).
      - Dificuldade (Fácil, Médio ou Difícil).
      - Explicação curta do porquê a resposta está correta.`;

      const parts: any[] = [
        { text: prompt },
        { inlineData: { mimeType: examFile.type, data: examBase64 } }
      ];

      if (answerKeyFile && answerKeyBase64) {
        parts.push({ inlineData: { mimeType: answerKeyFile.type, data: answerKeyBase64 } });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview", // Usando o modelo flash para maior velocidade de processamento
        contents: [{ parts }],
        config: { 
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              examMetadata: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  banca: { type: Type.STRING },
                  career: { type: Type.STRING },
                  year: { type: Type.INTEGER }
                }
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correct_option: { type: Type.INTEGER },
                    subject: { type: Type.STRING },
                    banca: { type: Type.STRING },
                    career: { type: Type.STRING },
                    year: { type: Type.INTEGER },
                    difficulty: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    image_url: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      setUploadStep('Verificando questões duplicadas no banco de dados...');

      let jsonStr = result.text || '{"questions": []}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(jsonStr);
      
      const extracted = parsed.questions || [];
      
      if (extracted.length === 0) {
        setUploadStatus({ success: false, message: "Nenhuma questão encontrada no arquivo." });
        setExtractedQuestions([]);
        setExamMetadata(null);
        return;
      }

      try {
        const filterRes = await fetch('/api/admin/filter-duplicates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questions: extracted })
        });

        if (filterRes.ok) {
          const filterData = await filterRes.json();
          setExtractedQuestions(filterData.uniqueQuestions);
          setExamMetadata(parsed.examMetadata || null);
          
          if (filterData.uniqueQuestions.length === 0) {
            setUploadStatus({ 
              success: false, 
              message: filterData.duplicateCount > 0 
                ? `Todas as ${filterData.duplicateCount} questões encontradas já existem no banco de dados.` 
                : "Nenhuma questão encontrada no arquivo." 
            });
          } else {
            setUploadStatus({ 
              success: true, 
              message: `${filterData.uniqueQuestions.length} questões novas extraídas com sucesso. ${filterData.duplicateCount > 0 ? `(${filterData.duplicateCount} duplicadas removidas). ` : ''}Verifique e salve no banco.` 
            });
          }
        } else {
          throw new Error('Falha ao filtrar duplicatas');
        }
      } catch (err) {
        console.error("Filter error:", err);
        // Fallback if filter fails
        setExtractedQuestions(extracted);
        setExamMetadata(parsed.examMetadata || null);
        setUploadStatus({ success: true, message: `${extracted.length} questões extraídas (aviso: falha ao verificar duplicatas).` });
      }
    } catch (error) {
      console.error("AI Upload Error:", error);
      setUploadStatus({ success: false, message: "Erro ao processar arquivo com IA." });
    } finally {
      setUploading(false);
      setUploadStep('');
    }
  };

  const handleQuestionImageUpload = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newQuestions = [...extractedQuestions];
      newQuestions[idx].image_url = reader.result as string;
      setExtractedQuestions(newQuestions);
    };
    reader.readAsDataURL(file);
  };

  const saveQuestions = async () => {
    if (extractedQuestions.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/save-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: extractedQuestions, examMetadata })
      });
      if (res.ok) {
        setUploadStatus({ success: true, message: `${extractedQuestions.length} questões salvas com sucesso!` });
        setExtractedQuestions([]);
        setExamMetadata(null);
        setExamFile(null);
        setAnswerKeyFile(null);
        fetchAdminData(); // Refresh stats
      } else {
        setUploadStatus({ success: false, message: "Erro ao salvar questões no banco." });
      }
    } catch (error) {
      setUploadStatus({ success: false, message: "Erro na conexão com o servidor." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUserSaving(true);
    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : '/api/admin/users';
      const method = editingUser ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userFormData)
      });
      
      if (res.ok) {
        await fetchAdminData();
        setIsUserModalOpen(false);
        setEditingUser(null);
        setUserFormData({ email: '', password: '', role: 'user', plan: 'free' });
      } else {
        const data = await res.json();
        alert(data.error || "Erro ao salvar usuário");
      }
    } catch (error) {
      alert("Erro na conexão com o servidor.");
    } finally {
      setIsUserSaving(false);
    }
  };

  const handleSavePixKey = async () => {
    setIsPixSaving(true);
    try {
      const res = await fetch('/api/admin/settings/pix', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pixKey })
      });
      if (res.ok) {
        alert("Chave PIX atualizada com sucesso!");
      } else {
        alert("Erro ao salvar chave PIX.");
      }
    } catch (error) {
      alert("Erro na conexão com o servidor.");
    } finally {
      setIsPixSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Carregando painel administrativo...</div>;

  return (
    <div className="space-y-8 pb-20">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-200 flex justify-between items-start">
          <div>
            <p className="text-zinc-500 text-sm mb-1">Total de Usuários</p>
            <h4 className="text-3xl font-black text-zinc-900">{stats?.totalUsers}</h4>
          </div>
          <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400">
            <Users size={24} />
          </div>
        </div>
        <div className="bg-emerald-900 text-white p-6 rounded-3xl flex justify-between items-start">
          <div>
            <p className="text-emerald-300 text-sm mb-1">Receita Total</p>
            <h4 className="text-3xl font-black">R$ {stats?.totalRevenue.toFixed(2)}</h4>
          </div>
          <div className="w-12 h-12 bg-emerald-800/50 rounded-2xl flex items-center justify-center text-emerald-300">
            <Wallet size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-200 flex justify-between items-start">
          <div>
            <p className="text-zinc-500 text-sm mb-1">Planos Ativos</p>
            <div className="flex gap-4 mt-2">
              {(stats?.activePlans || []).map(p => (
                <div key={p.plan} className="text-center">
                  <p className="text-[10px] font-bold uppercase text-zinc-400">{p.plan}</p>
                  <p className="font-bold">{p.count}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400">
            <CreditCard size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Exam Upload Section */}
        <section className="bg-white rounded-3xl border border-zinc-200 overflow-hidden lg:col-span-2">
          <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
            <h3 className="font-bold text-zinc-900 flex items-center gap-2">
              <Upload size={20} className="text-purple-600" /> Sistema de Importação Inteligente (IA)
            </h3>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Beta</div>
          </div>
          <div className="p-8">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 border-2 border-dashed border-zinc-200 rounded-3xl hover:border-purple-500 transition-all group relative bg-white">
                  <input 
                    type="file" 
                    accept="image/*,application/pdf" 
                    onChange={(e) => setExamFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    disabled={uploading}
                  />
                  <div className="space-y-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto transition-transform ${examFile ? 'bg-purple-600 text-white' : 'bg-purple-50 text-purple-600 group-hover:scale-110'}`}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">1. Arquivo da Prova</h4>
                      <p className="text-xs text-zinc-500 mt-1 line-clamp-1">
                        {examFile ? examFile.name : 'Obrigatório (PDF/Imagem)'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-2 border-dashed border-zinc-200 rounded-3xl hover:border-emerald-500 transition-all group relative bg-white">
                  <input 
                    type="file" 
                    accept="image/*,application/pdf" 
                    onChange={(e) => setAnswerKeyFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    disabled={uploading}
                  />
                  <div className="space-y-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto transition-transform ${answerKeyFile ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600 group-hover:scale-110'}`}>
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">2. Gabarito (Opcional)</h4>
                      <p className="text-xs text-zinc-500 mt-1 line-clamp-1">
                        {answerKeyFile ? answerKeyFile.name : 'Recomendado para precisão'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={processExamFiles}
                disabled={uploading || !examFile}
                className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {uploading ? (
                  <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> {uploadStep}</>
                ) : (
                  <><BrainCircuit size={20} /> Processar com Inteligência Artificial</>
                )}
              </button>

              {uploadStatus && (
                <div className={`p-4 rounded-xl text-sm font-bold ${uploadStatus.success ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {uploadStatus.message}
                </div>
              )}

              {extractedQuestions.length > 0 && (
                <div className="space-y-6 text-left">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-zinc-900">{extractedQuestions.length} Questões Identificadas</h4>
                    <button 
                      onClick={saveQuestions}
                      disabled={saving}
                      className="bg-purple-600 text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      {saving ? 'Salvando...' : <><Save size={16} /> Confirmar e Salvar no Banco</>}
                    </button>
                  </div>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {(extractedQuestions || []).map((q, idx) => (
                      <div key={idx} className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 space-y-2">
                        <div className="flex gap-2">
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded uppercase">{q.subject}</span>
                          <span className="px-2 py-0.5 bg-zinc-200 text-zinc-600 text-[10px] font-bold rounded uppercase">{q.difficulty}</span>
                        </div>
                        <p className="text-sm font-medium text-zinc-800">{q.text}</p>
                        {q.image_url && (
                          <div className="mt-2 rounded-xl overflow-hidden border border-zinc-200">
                            <img src={q.image_url} alt="Imagem da questão" className="max-w-full h-auto" />
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          {(q.options || []).map((opt: string, i: number) => (
                            <div key={i} className={`text-[10px] p-2 rounded border ${i === q.correct_option ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold' : 'bg-white border-zinc-100 text-zinc-500'}`}>
                              {String.fromCharCode(65 + i)}) {opt}
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 flex justify-end">
                          <label className="cursor-pointer text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1">
                            <Upload size={14} /> Anexar Print da Questão
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => handleQuestionImageUpload(idx, e)}
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Exams Table */}
        <section className="bg-white rounded-3xl border border-zinc-200 overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="font-bold text-zinc-900 flex items-center gap-2">
              <BookOpen size={20} className="text-blue-600" /> Provas Importadas
            </h3>
            <span className="text-sm text-zinc-500 font-medium">{exams.length} provas</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/50 text-zinc-500 text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold">Título da Prova</th>
                  <th className="p-4 font-bold">Banca</th>
                  <th className="p-4 font-bold">Cargo/Órgão</th>
                  <th className="p-4 font-bold">Ano</th>
                  <th className="p-4 font-bold">Questões</th>
                  <th className="p-4 font-bold">Data de Importação</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-zinc-100">
                {(exams || []).map((exam) => (
                  <tr key={exam.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="p-4 font-medium text-zinc-900">{exam.title}</td>
                    <td className="p-4 text-zinc-600">{exam.banca_name}</td>
                    <td className="p-4 text-zinc-600">{exam.career_name}</td>
                    <td className="p-4 text-zinc-600">{exam.year}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 font-bold rounded-lg text-xs">
                        {exam.question_count}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-500">
                      {new Date(exam.created_at).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
                {exams.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-zinc-500">
                      Nenhuma prova importada ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Users Table */}
        <section className="bg-white rounded-3xl border border-zinc-200 overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="font-bold text-zinc-900 flex items-center gap-2">
              <Users size={20} className="text-emerald-600" /> Gerenciamento de Clientes
            </h3>
            <button 
              onClick={() => {
                setEditingUser(null);
                setUserFormData({ email: '', password: '', role: 'user', plan: 'free' });
                setIsUserModalOpen(true);
              }}
              className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all"
            >
              + Novo Usuário
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 text-zinc-500 text-xs uppercase font-bold">
                <tr>
                  <th className="px-6 py-4">Usuário</th>
                  <th className="px-6 py-4">Plano</th>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {(users || []).map(u => (
                  <tr key={u.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-zinc-900 text-sm">{u.email}</p>
                      <p className="text-xs text-zinc-400">{u.role}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        u.plan === 'elite' ? 'bg-amber-100 text-amber-700' : 
                        u.plan === 'pro' ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
                      }`}>
                        {u.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-500">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => {
                          setEditingUser(u);
                          setUserFormData({ email: u.email, password: '', role: u.role, plan: u.plan });
                          setIsUserModalOpen(true);
                        }}
                        className="text-emerald-600 hover:text-emerald-700 font-bold text-sm"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Financial Table */}
        <section className="bg-white rounded-3xl border border-zinc-200 overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="font-bold text-zinc-900 flex items-center gap-2">
              <Wallet size={20} className="text-blue-600" /> Sistema Financeiro
            </h3>
          </div>
          
          <div className="p-6 border-b border-zinc-100 bg-zinc-50/50">
            <h4 className="font-bold text-zinc-900 mb-4">Configuração PIX</h4>
            <div className="flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Chave PIX (Email, CPF, Celular ou Aleatória)</label>
                <input 
                  type="text" 
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  placeholder="Sua chave PIX..."
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>
              <button 
                onClick={handleSavePixKey}
                disabled={isPixSaving}
                className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all disabled:opacity-50"
              >
                {isPixSaving ? 'Salvando...' : 'Salvar Chave'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 text-zinc-500 text-xs uppercase font-bold">
                <tr>
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Valor</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {(payments || []).map(p => (
                  <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-zinc-900 text-sm">{p.email}</p>
                      <p className="text-xs text-zinc-400 uppercase">{p.method}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600 text-sm">
                      R$ {Number(p.amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase">
                        <CheckCircle2 size={12} /> {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {isUserModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
            >
              <h3 className="text-2xl font-bold text-zinc-900 mb-6">
                {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
              </h3>
              
              <form onSubmit={handleSaveUser} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Email</label>
                  <input 
                    type="email" 
                    required
                    value={userFormData.email}
                    onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">
                    {editingUser ? 'Nova Senha (deixe em branco para não alterar)' : 'Senha'}
                  </label>
                  <input 
                    type="password" 
                    required={!editingUser}
                    value={userFormData.password}
                    onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase">Nível</label>
                    <select 
                      value={userFormData.role}
                      onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="user">Usuário</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase">Plano</label>
                    <select 
                      value={userFormData.plan}
                      onChange={(e) => setUserFormData({ ...userFormData, plan: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="free">Grátis</option>
                      <option value="pro">Pro</option>
                      <option value="elite">Elite</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsUserModalOpen(false)}
                    className="flex-1 bg-zinc-100 text-zinc-600 font-bold py-3 rounded-xl hover:bg-zinc-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={isUserSaving}
                    className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50"
                  >
                    {isUserSaving ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StudentDashboard({ stats, subjects, onNavigate }: { stats: Stats, subjects: Subject[], onNavigate: (tab: any) => void }) {
  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  
  const chartData = stats.daily && stats.daily.length > 0 ? stats.daily : [
    { date: '01/03', total: 5 },
    { date: '02/03', total: 8 },
    { date: '03/03', total: 12 },
    { date: '04/03', total: 7 },
    { date: '05/03', total: 15 },
    { date: '06/03', total: 10 },
    { date: '07/03', total: 20 },
  ];

  const subjectData = (stats.bySubject || [])
    .filter(s => s.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return (
    <div className="space-y-8 pb-20">
      {/* Daily Goal & Welcome */}
      <div className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 border-4 border-emerald-50">
            <Trophy size={40} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-zinc-900">Meta Diária</h3>
            <p className="text-zinc-500">Você resolveu {stats.daily?.[(stats.daily?.length || 0) - 1]?.total || 0} de 20 questões hoje.</p>
          </div>
        </div>
        <div className="flex-1 max-w-md w-full">
          <div className="flex justify-between text-sm font-bold mb-2">
            <span className="text-emerald-600">{Math.min(100, Math.round(((stats.daily?.[(stats.daily?.length || 0) - 1]?.total || 0) / 20) * 100))}% concluído</span>
            <span className="text-zinc-400">20 questões</span>
          </div>
          <div className="h-4 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, ((stats.daily?.[(stats.daily?.length || 0) - 1]?.total || 0) / 20) * 100)}%` }}
              className="h-full bg-emerald-500 rounded-full shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Resolvidas" 
          value={stats.total} 
          icon={<BookOpen className="text-blue-600" />} 
          color="bg-blue-50"
        />
        <StatCard 
          title="Acertos" 
          value={stats.correct} 
          icon={<CheckCircle2 className="text-emerald-600" />} 
          color="bg-emerald-50"
          percentage={accuracy}
        />
        <StatCard 
          title="Erros" 
          value={stats.wrong} 
          icon={<XCircle className="text-rose-600" />} 
          color="bg-rose-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progress Chart */}
        <section className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Evolução de Estudos</h3>
              <p className="text-zinc-500 text-sm">Questões resolvidas nos últimos 7 dias</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <BarChart3 size={24} />
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderRadius: '12px', 
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#059669" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#059669', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Performance by Subject */}
        <section className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Desempenho por Disciplina</h3>
              <p className="text-zinc-500 text-sm">Top 5 disciplinas com mais questões</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
              <Trophy size={24} />
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 600 }}
                  width={100}
                />
                <Tooltip 
                  cursor={{ fill: '#f9fafb' }}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderRadius: '12px', 
                    border: '1px solid #e5e7eb'
                  }}
                />
                <Bar dataKey="correct" fill="#059669" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="total" fill="#e5e7eb" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <section className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="font-bold text-zinc-900 flex items-center gap-2">
              <Timer size={20} className="text-emerald-600" /> Atividade Recente
            </h3>
            <button 
              onClick={() => onNavigate('questions')}
              className="text-xs font-bold text-emerald-600 hover:underline uppercase tracking-wider"
            >
              Ver Tudo
            </button>
          </div>
          <div className="divide-y divide-zinc-50">
            {(stats.bySubject || []).filter(s => s.total > 0).length === 0 ? (
              <div className="p-12 text-center text-zinc-400">
                Nenhuma atividade registrada ainda. Comece a resolver questões!
              </div>
            ) : (
              (stats.bySubject || []).filter(s => s.total > 0).slice(0, 5).map((s, idx) => (
                <div key={idx} className="p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      (s.correct / s.total) > 0.7 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 text-sm">{s.name}</p>
                      <p className="text-xs text-zinc-500">{s.total} questões resolvidas</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-zinc-900">{Math.round((s.correct / s.total) * 100)}%</p>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Precisão</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* AI Recommendation */}
        <section className="bg-zinc-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
          <div className="relative z-10 h-full flex flex-col">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold mb-6 w-fit uppercase tracking-widest">
              <BrainCircuit size={14} />
              IA RECOMENDA
            </div>
            <h3 className="text-2xl font-bold mb-4 leading-tight">Foco em Direito Administrativo</h3>
            <p className="text-zinc-400 text-sm mb-8 leading-relaxed flex-1">
              Seu desempenho em "Atos Administrativos" está abaixo da média regional. Recomendamos revisar este tópico hoje.
            </p>
            <button 
              onClick={() => onNavigate('questions')}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-900 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              Iniciar Revisão <ArrowRight size={18} />
            </button>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-3xl -mr-20 -mt-20 rounded-full"></div>
        </section>
      </div>
    </div>
  );
}
