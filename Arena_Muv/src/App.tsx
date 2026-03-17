import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Trophy, ShoppingBag, User as UserIcon, History as HistoryIcon, Bell, QrCode, LogOut, Settings, HelpCircle, ChevronRight, Search, Plus, Calendar, Users, LayoutDashboard, CheckCircle2, Award, Zap, ArrowLeft, Eye, Mail, Lock, BadgeCheck, GraduationCap, FileText, ShieldCheck, BarChart3, Users2, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { cn } from './lib/utils';
import { supabase } from './lib/supabase';
import { MOCK_USER, MOCK_REWARDS, MOCK_HISTORY, MOCK_RANKING, MOCK_TEACHER, MOCK_ADMIN } from './constants';
import { User } from './types';
import { BottomNav } from './components/BottomNav';
import { PageWrapper } from './components/PageWrapper';
import { generateReferralCode, getReferrerId } from './helpers/referral';


// --- Components ---

const ProtectedRoute = ({ children, user }: { children: React.ReactNode, user: User | null }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// --- Pages ---

const Splash = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-between p-8 bg-gradient-to-b from-[#4A0404] to-[#3A0303] z-[100]">
      <div className="h-20" />
      <div className="flex flex-col items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/20">
          <Trophy className="text-[#4A0404] size-12" />
        </div>
        <div className="text-center">
          <h1 className="text-primary tracking-tighter text-5xl md:text-6xl font-bold leading-none">
            MOVE ARENA
          </h1>
          <p className="text-primary/60 text-lg font-medium tracking-widest mt-2 uppercase">
            Level Up Your Body
          </p>
        </div>
      </div>
      <div className="w-full max-w-xs flex flex-col gap-6 mb-12">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <p className="text-primary text-sm font-semibold tracking-wide uppercase">Initialising Arena</p>
            <span className="text-primary text-xs font-bold">{progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-primary/10 overflow-hidden border border-primary/5">
            <motion.div
              className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(255,217,0,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-center items-center gap-2 text-primary/40 text-xs">
            <Zap className="size-4" />
            <span>Optimizing workout data...</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      if (data.user) {
        const role = data.user.user_metadata?.role || 'student';
        if (role === 'teacher') {
          navigate('/teacher-dashboard');
        } else if (role === 'admin') {
          navigate('/admin-dashboard');
        } else {
          navigate('/home');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Usuário não encontrado ou senha incorreta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="min-h-screen bg-background-dark flex items-center justify-center p-4 font-display">
        <div className="w-full max-w-[480px] bg-surface-dark p-8 rounded-2xl border border-primary/10 shadow-2xl">
          <div className="mb-10 text-center">
            <div className="bg-primary text-background-dark w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg rotate-3">
              <Trophy className="size-8" />
            </div>
            <h2 className="text-primary text-2xl font-bold tracking-widest">MOVE ARENA</h2>
            <p className="text-slate-400 text-[10px] font-bold mt-1 uppercase tracking-[0.2em]">Level Up Your Body</p>
          </div>
          <h1 className="text-white text-3xl font-bold text-center mb-8">Bem-vindo</h1>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm text-center font-bold">
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="flex flex-col">
              <p className="text-slate-400 text-xs font-bold uppercase pb-2 ml-1 tracking-wider">Email</p>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary size-5 transition-colors" />
                <input
                  className="w-full rounded-xl text-white bg-black/40 h-14 pl-12 pr-4 border border-white/5 focus:border-primary/50 outline-none transition-all"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col">
              <p className="text-slate-400 text-xs font-bold uppercase pb-2 ml-1 tracking-wider">Senha</p>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary size-5 transition-colors" />
                <input
                  type="password"
                  className="w-full rounded-xl text-white bg-black/40 h-14 pl-12 pr-12 border border-white/5 focus:border-primary/50 outline-none transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  <Eye className="size-5" />
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-xl h-14 bg-primary text-background-dark text-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-primary/10 disabled:opacity-50">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
            <div className="flex flex-col gap-4 mt-6 items-center">
              <button type="button" className="text-slate-400 text-sm font-medium hover:text-primary transition-colors">Esqueci minha senha</button>
              <div className="flex items-center gap-2 w-full px-4">
                <div className="h-px bg-white/10 flex-1" />
                <span className="text-slate-500 text-[10px] font-bold uppercase">Ou</span>
                <div className="h-px bg-white/10 flex-1" />
              </div>
              <Link to="/register" className="flex w-full items-center justify-center rounded-xl h-12 border border-white/10 text-white font-bold text-sm uppercase tracking-wider hover:bg-white/5 transition-colors">
                Criar nova conta
              </Link>
            </div>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cpf: '',
    password: '',
    referralCode: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.cpf || !formData.password) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            cpf: formData.cpf,
            phone: formData.phone,
            referralCode: formData.referralCode, // Code used to sign up (optional)
            ownReferralCode: generateReferralCode(formData.name), // This user's personal code
            role: 'student',
          }
        }
      });

      if (error) throw error;

      const user = data.user

      const referrerId = await getReferrerId(formData.referralCode)

      if (referrerId && user) {
        await supabase
          .from("profiles")
          .update({ referred_by_id: referrerId })
          .eq("id", user.id)
      }

      navigate('/home');
    } catch (err: any) {
      setError(err.message || 'Erro ao cadastrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="min-h-screen bg-background-dark flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-[480px] bg-surface-dark p-8 rounded-3xl border border-primary/10 shadow-2xl">
          <div className="flex items-center mb-8">
            <Link to="/login" className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><ArrowLeft className="size-6" /></Link>
            <h2 className="text-xl font-black uppercase tracking-tight flex-1 text-center pr-10">Criar Conta</h2>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-white text-3xl font-black uppercase tracking-tighter mb-2">Junte-se à Arena</h1>
            <p className="text-slate-500 text-sm font-medium">Comece sua jornada de transformação hoje.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                {error}
              </div>
            )}
            {[
              { label: 'Nome Completo', icon: UserIcon, field: 'name', placeholder: 'Como quer ser chamado?' },
              { label: 'E-mail', icon: Mail, field: 'email', placeholder: 'seu@email.com' },
              { label: 'Telefone', icon: Bell, field: 'phone', placeholder: '(00) 00000-0000' },
              { label: 'CPF', icon: FileText, field: 'cpf', placeholder: '000.000.000-00' },
              { label: 'Senha', icon: Lock, field: 'password', placeholder: '••••••••', type: 'password' },
              { label: 'Código de Convite (Opcional)', icon: Zap, field: 'referralCode', placeholder: 'Ex: ARENA-123' },
            ].map((field) => (
              <div key={field.label} className="flex flex-col">
                <p className="text-slate-400 text-[10px] font-black uppercase pb-2 ml-1 tracking-widest">{field.label}</p>
                <div className="relative group">
                  <field.icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary size-5 transition-colors" />
                  <input
                    className="w-full rounded-xl text-white bg-black/40 h-14 pl-12 pr-4 border border-white/5 focus:border-primary/50 outline-none transition-all"
                    placeholder={field.placeholder}
                    type={field.type || 'text'}
                    value={(formData as any)[field.field]}
                    onChange={(e) => handleInputChange(field.field, e.target.value)}
                    required={field.field !== 'referralCode'}
                  />
                </div>
              </div>
            ))}
            <div className="flex items-start gap-3 py-2">
              <input type="checkbox" required className="mt-1 rounded border-none bg-black/40 text-primary focus:ring-primary h-5 w-5" />
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider leading-relaxed">
                Eu concordo com os <span className="text-primary">Termos de Uso</span> e a <span className="text-primary">Política de Privacidade</span> da Move Arena.
              </p>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-primary hover:brightness-110 text-background-dark font-black py-5 rounded-2xl text-lg transition-all flex items-center justify-center gap-2 uppercase tracking-widest shadow-lg shadow-primary/10 disabled:opacity-50">
              {loading ? 'Cadastrando...' : <>Cadastrar <CheckCircle2 className="size-6" /></>}
            </button>
            <div className="text-center pt-4">
              <p className="text-slate-500 text-sm font-medium">
                Já possui uma conta? <Link to="/login" className="text-primary font-black hover:underline uppercase tracking-tight">Entre aqui</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};

const HomePage = ({ user, onUpdateUser }: { user: User, onUpdateUser: (u: User) => void }) => {
  const [showSuccess, setShowSuccess] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const referralCode = useMemo(() => user.referralCode || generateReferralCode(user.name), [user.referralCode, user.name]);

  const handlePresence = () => {
    onUpdateUser({ ...user, points: user.points + 5 });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <PageWrapper>
      <div className="bg-background-dark text-slate-100 min-h-screen pb-24">
        <header className="flex items-center justify-between p-4 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10 border-b border-primary/10">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl border-2 border-primary bg-cover bg-center shadow-lg shadow-primary/10 flex items-center justify-center bg-surface-dark overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="size-6 text-primary/40" />
              )}
            </div>
            <div>
              <p className="text-[10px] text-primary/70 font-bold uppercase tracking-wider">Bem-vindo,</p>
              <h1 className="text-lg font-bold leading-tight">{user.name}</h1>
            </div>
          </div>
          <button className="size-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            <Bell className="size-5" />
          </button>
        </header>
        <main className="p-4 space-y-6">
          <section className="relative overflow-hidden rounded-2xl bg-primary p-6 text-background-dark shadow-xl">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 size-32 bg-background-dark/10 rounded-full blur-2xl" />
            <div className="relative z-10 flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Award className="size-5 fill-current" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Saldo Mov Coins</span>
              </div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-5xl font-black tracking-tighter">{user.points.toLocaleString()}</span>
                <span className="text-lg font-bold">MOV</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-background-dark/10 pt-4">
                <p className="text-[10px] font-bold uppercase opacity-80 tracking-wider">Top 1% este mês</p>
                <Link to="/history" className="bg-background-dark text-primary px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest">Extrato</Link>
              </div>
            </div>
          </section>

          <button
            onClick={handlePresence}
            className="w-full flex items-center justify-center gap-3 bg-primary text-background-dark font-black py-5 rounded-2xl shadow-xl shadow-primary/10 active:scale-[0.98] transition-all group"
          >
            <QrCode className="size-8 group-hover:scale-110 transition-transform" />
            <span className="text-xl uppercase tracking-tighter">Marcar Presença</span>
          </button>

          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-emerald-500 text-white p-4 rounded-2xl flex items-center gap-3 shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 className="size-6" />
                <p className="font-bold uppercase tracking-tight text-sm">Presença confirmada com sucesso!</p>
              </motion.div>
            )}
          </AnimatePresence>

          <section className="bg-surface-dark border border-primary/10 rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <BadgeCheck className="size-12 text-primary/10 -rotate-12" />
            </div>
            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-2 text-primary">
                <Zap className="size-5 fill-current" />
                <h3 className="font-black text-lg uppercase tracking-tight">Convide e Ganhe</h3>
              </div>
              <p className="text-sm text-slate-400 font-medium">Ganhe <span className="text-primary font-bold">100 MOV</span> por cada amigo que se cadastrar na arena.</p>
              <div className="flex items-center gap-3">
                <div
                  onClick={() => {
                    navigator.clipboard.writeText(referralCode);
                    setCopySuccess(true);
                    setTimeout(() => setCopySuccess(false), 2000);
                  }}
                  className="flex-1 bg-black/40 border border-dashed border-primary/30 rounded-xl p-3 flex justify-between items-center group cursor-pointer hover:border-primary transition-colors relative"
                >
                  <span className="font-mono font-bold text-lg tracking-widest text-primary">{referralCode}</span>
                  {copySuccess && (
                    <span className="absolute right-3 text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Copiado!</span>
                  )}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(referralCode);
                    setCopySuccess(true);
                    setTimeout(() => setCopySuccess(false), 2000);
                  }}
                  className="bg-primary text-background-dark px-4 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:brightness-110 transition-all"
                >
                  Compartilhar
                </button>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-4">
            <Link to="/ranking" className="bg-surface-dark border border-primary/10 p-5 rounded-2xl flex flex-col gap-4 group hover:border-primary/30 transition-all">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <Trophy className="size-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider">Ranking</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Posição: 1º Lugar</p>
              </div>
            </Link>
            <Link to="/store" className="bg-surface-dark border border-primary/10 p-5 rounded-2xl flex flex-col gap-4 group hover:border-primary/30 transition-all">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <ShoppingBag className="size-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider">Prêmios</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">8 itens disponíveis</p>
              </div>
            </Link>
          </div>
        </main>
      </div>
    </PageWrapper>
  );
};

const StorePage = ({ user, rewards }: { user: User, rewards: any[] }) => {
  const [selectedReward, setSelectedReward] = useState<any>(null);

  return (
    <PageWrapper>
      <div className="bg-background-dark text-slate-100 min-h-screen pb-24">
        <header className="sticky top-0 z-50 bg-background-dark/80 backdrop-blur-md border-b border-primary/10 p-4">
          <div className="flex items-center justify-between max-w-2xl mx-auto w-full">
            <div className="flex items-center gap-3">
              <Link to="/home" className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><ArrowLeft className="size-6" /></Link>
              <h2 className="text-xl font-black uppercase tracking-tight">Loja de Prêmios</h2>
            </div>
            <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
              <Zap className="size-4 text-primary fill-current" />
              <span className="text-primary font-black text-sm tracking-tighter">{user.points.toLocaleString()} MOV</span>
            </div>
          </div>
        </header>
        <main className="p-4 space-y-6">
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {['Todos', 'Suplementos', 'Vestuário', 'Acessórios'].map((cat, i) => (
              <button key={cat} className={cn("px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border", i === 0 ? "bg-primary text-background-dark border-primary" : "bg-surface-dark text-slate-400 border-primary/10 hover:border-primary/30")}>
                {cat}
              </button>
            ))}
          </div>
          <div className="grid gap-4">
            {rewards.map((reward) => (
              <div key={reward.id} className="bg-surface-dark rounded-2xl border border-primary/10 overflow-hidden group hover:border-primary/30 transition-all">
                <div className="aspect-video relative overflow-hidden">
                  <img src={reward.image} alt={reward.name} className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-dark via-surface-dark/20 to-transparent" />
                  {reward.isBestSeller && (
                    <span className="absolute top-4 left-4 bg-red-600 text-white text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-lg">Mais Vendido</span>
                  )}
                  <div className="absolute bottom-4 right-4 text-right">
                    <p className="text-primary text-3xl font-black leading-none tracking-tighter">{reward.cost}</p>
                    <p className="text-primary/60 text-[10px] font-black uppercase tracking-widest">MOV COINS</p>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-black uppercase tracking-tight mb-1">{reward.name}</h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed">{reward.description}</p>
                  <button
                    onClick={() => setSelectedReward(reward)}
                    className="w-full mt-6 bg-primary text-background-dark font-black py-4 rounded-xl hover:brightness-110 active:scale-[0.98] transition-all uppercase tracking-widest"
                  >
                    Resgatar Agora
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>

        <AnimatePresence>
          {selectedReward && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedReward(null)}
                className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full max-w-sm bg-surface-dark border border-primary/20 rounded-3xl p-8 flex flex-col items-center text-center"
              >
                <div className="size-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <ShoppingBag className="size-10" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Confirmar Resgate?</h3>
                <p className="text-slate-400 text-sm mb-8">
                  Você está prestes a trocar <span className="text-primary font-bold">{selectedReward.cost} MOV</span> por <span className="text-white font-bold">{selectedReward.name}</span>.
                </p>

                <div className="flex flex-col w-full gap-3">
                  <button
                    onClick={() => setSelectedReward(null)}
                    className="w-full py-4 bg-primary text-background-dark font-black rounded-xl uppercase tracking-widest shadow-lg shadow-primary/10"
                  >
                    Confirmar
                  </button>
                  <button
                    onClick={() => setSelectedReward(null)}
                    className="w-full py-4 bg-white/5 text-slate-400 font-black rounded-xl uppercase tracking-widest hover:bg-white/10 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
};

const HistoryPage = ({ user }: { user: User }) => (
  <PageWrapper>
    <div className="bg-background-dark text-slate-100 min-h-screen pb-24">
      <header className="sticky top-0 p-4 flex items-center justify-between bg-background-dark/90 backdrop-blur-md z-10 border-b border-primary/10">
        <Link to="/home" className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><ArrowLeft className="size-6" /></Link>
        <h2 className="text-xl font-black uppercase tracking-tight">Histórico</h2>
        <button className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><Settings className="size-6" /></button>
      </header>
      <div className="px-4 py-6">
        <div className="bg-primary rounded-2xl p-6 flex items-center justify-between shadow-xl shadow-primary/10">
          <div>
            <p className="text-background-dark/60 text-[10px] font-black uppercase tracking-widest">Saldo Atual</p>
            <p className="text-4xl font-black text-background-dark mt-1 tracking-tighter">{user.points.toLocaleString()} <span className="text-lg">MOV</span></p>
          </div>
          <div className="bg-background-dark/10 p-4 rounded-2xl text-background-dark"><ShoppingBag className="size-8" /></div>
        </div>
      </div>
      <div className="px-4 space-y-6">
        <h3 className="text-lg font-black uppercase tracking-tight px-2">Atividades Recentes</h3>
        <div className="space-y-8 relative px-2">
          <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-primary/10" />
          {MOCK_HISTORY.map((item) => (
            <div key={item.id} className="flex gap-6 relative z-10">
              <div className="size-10 rounded-xl bg-surface-dark text-primary flex items-center justify-center border border-primary/20 shadow-lg">
                {item.pointsEarned > 0 ? <CheckCircle2 className="size-5" /> : <ShoppingBag className="size-5" />}
              </div>
              <div className="flex-1 flex justify-between items-start">
                <div>
                  <p className="font-bold uppercase tracking-tight text-sm">{item.type}</p>
                  <p className="text-slate-500 text-[10px] font-bold mt-1 uppercase tracking-wider">{item.timestamp} • {item.location}</p>
                </div>
                <p className={cn("font-black tracking-tighter text-lg", item.pointsEarned > 0 ? "text-primary" : "text-slate-500")}>
                  {item.pointsEarned > 0 ? `+${item.pointsEarned}` : item.pointsEarned} <span className="text-[10px] uppercase tracking-widest">MOV</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </PageWrapper>
);

const RankingPage = ({ user, registeredUsers }: { user: User, registeredUsers: User[] }) => {
  const rankingData = registeredUsers.length > 0
    ? registeredUsers
      .filter(u => u.role === 'student' || !u.role)
      .sort((a, b) => b.points - a.points)
      .map((u, i) => ({
        userId: u.id,
        name: u.name,
        points: u.points,
        avatar: u.avatar || '',
        tier: u.points >= 1000 ? 'Elite' : u.points >= 500 ? 'Pro' : 'Aspirante',
        rank: i + 1
      }))
    : MOCK_RANKING;

  return (
    <PageWrapper>
      <div className="bg-background-dark text-slate-100 min-h-screen pb-24">
        <header className="p-4 sticky top-0 bg-background-dark/80 backdrop-blur-md border-b border-primary/10 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <Link to="/home" className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><ArrowLeft className="size-6" /></Link>
            <h1 className="text-xl font-black uppercase tracking-tight">Move Arena Ranking</h1>
          </div>
          <button className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><ShoppingBag className="size-5" /></button>
        </header>
        <main className="p-4">
          <div className="flex items-end justify-center gap-2 mt-12 mb-12 min-h-[200px]">
            {/* 2nd */}
            {rankingData.length > 1 && (
              <div className="flex flex-col items-center w-24">
                <div className="relative mb-3">
                  <div className="size-20 rounded-2xl border-4 border-slate-400 overflow-hidden shadow-lg flex items-center justify-center bg-surface-dark">
                    {rankingData[1].avatar ? (
                      <img src={rankingData[1].avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="size-8 text-slate-600" />
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-slate-400 text-background-dark text-xs font-black w-8 h-8 rounded-xl flex items-center justify-center border-4 border-background-dark">2</div>
                </div>
                <div className="h-20 w-full bg-slate-400/10 border-x border-t border-slate-400/20 rounded-t-2xl flex flex-col items-center pt-2 px-1 text-center">
                  <p className="text-[10px] font-bold truncate w-full uppercase tracking-tight">{rankingData[1].name}</p>
                  <p className="text-[10px] font-black text-primary mt-1">{rankingData[1].points} MC</p>
                </div>
              </div>
            )}

            {/* 1st */}
            {rankingData.length > 0 && (
              <div className="flex flex-col items-center w-28 z-10">
                <div className="relative mb-4 -mt-8">
                  <div className="size-24 rounded-2xl border-4 border-primary overflow-hidden shadow-2xl shadow-primary/20 flex items-center justify-center bg-surface-dark">
                    {rankingData[0].avatar ? (
                      <img src={rankingData[0].avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="size-10 text-primary/40" />
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-primary text-background-dark text-sm font-black w-10 h-10 rounded-xl flex items-center justify-center border-4 border-background-dark">1</div>
                </div>
                <div className="h-28 w-full bg-primary rounded-t-2xl flex flex-col items-center pt-3 px-1 text-center shadow-[0_-10px_30_px_rgba(255,217,0,0.2)]">
                  <p className="text-xs font-black text-background-dark truncate w-full uppercase tracking-tighter">{rankingData[0].name}</p>
                  <p className="text-xs font-black text-background-dark/80 mt-1">{rankingData[0].points} MC</p>
                </div>
              </div>
            )}

            {/* 3rd */}
            {rankingData.length > 2 && (
              <div className="flex flex-col items-center w-24">
                <div className="relative mb-3">
                  <div className="size-20 rounded-2xl border-4 border-amber-700 overflow-hidden shadow-lg flex items-center justify-center bg-surface-dark">
                    {rankingData[2].avatar ? (
                      <img src={rankingData[2].avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="size-8 text-amber-900" />
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-amber-700 text-background-dark text-xs font-black w-8 h-8 rounded-xl flex items-center justify-center border-4 border-background-dark">3</div>
                </div>
                <div className="h-16 w-full bg-amber-700/10 border-x border-t border-amber-700/20 rounded-t-2xl flex flex-col items-center pt-2 px-1 text-center">
                  <p className="text-[10px] font-bold truncate w-full uppercase tracking-tight">{rankingData[2].name}</p>
                  <p className="text-[10px] font-black text-primary mt-1">{rankingData[2].points} MC</p>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-3">
            {rankingData.slice(3).map((entry) => (
              <div key={entry.userId} className={cn("flex items-center gap-4 p-4 rounded-2xl border transition-all", entry.userId === user.id ? "bg-primary/10 border-primary/30" : "bg-surface-dark border-primary/5")}>
                <span className={cn("text-lg font-black w-8 italic", entry.userId === user.id ? "text-primary" : "text-slate-600")}>{entry.rank < 10 ? `0${entry.rank}` : entry.rank}</span>
                <div className="size-12 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center bg-surface-dark">
                  {entry.avatar ? (
                    <img src={entry.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="size-6 text-slate-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("font-bold truncate uppercase tracking-tight", entry.userId === user.id && "text-primary")}>{entry.name}</p>
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{entry.tier}</p>
                </div>
                <div className="text-right">
                  <p className={cn("text-lg font-black leading-none tracking-tighter", entry.userId === user.id ? "text-primary" : "text-slate-100")}>{entry.points}</p>
                  <p className="text-[8px] font-black text-primary uppercase mt-1 tracking-widest">MOV COINS</p>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </PageWrapper>
  );
};

const ProfilePage = ({ user, onUpdateUser }: { user: User, onUpdateUser: (u: User) => void }) => {
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showUserData, setShowUserData] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [referralInput, setReferralInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleApplyReferral = async () => {
    if (!referralInput.trim()) return;
    setIsValidating(true);
    try {
      const { data, error } = await supabase.rpc('apply_referral_code', { referral_code_to_use: referralInput.trim() });
      if (error) throw error;

      if (data.success) {
        alert(data.message);
        // Refresh profile data
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (profile) {
          onUpdateUser({
            ...user,
            points: profile.points,
            usedReferralCode: profile.used_referral_code
          });
        }
        setReferralInput('');
      } else {
        alert(data.message);
      }
    } catch (err: any) {
      alert("Erro ao validar código: " + err.message);
    } finally {
      setIsValidating(false);
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <PageWrapper>
      <div className="bg-background-dark text-slate-100 min-h-screen pb-24">
        <header className="p-4 border-b border-primary/10 flex items-center justify-between sticky top-0 bg-background-dark/90 backdrop-blur-md z-10">
          <Link to="/home" className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><ArrowLeft className="size-6" /></Link>
          <h2 className="text-xl font-black uppercase tracking-tight flex-1 text-center pr-10">Meu Perfil</h2>
        </header>
        <div className="flex flex-col items-center p-8 gap-6">
          <div className="relative">
            <div className="size-32 rounded-3xl ring-4 ring-primary ring-offset-4 ring-offset-background-dark bg-cover bg-center shadow-2xl shadow-primary/20 flex items-center justify-center bg-surface-dark overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="size-12 text-primary/40" />
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 bg-primary text-background-dark rounded-xl p-2.5 border-4 border-background-dark shadow-lg" onClick={() => fileInputRef.current?.click()}><Settings className="size-5" /></button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
          </div>
          <div className="text-center">
            <p className="text-3xl font-black uppercase tracking-tight">{user.name}</p>
            <div className="flex items-center gap-2 mt-2 justify-center">
              <p className="text-primary font-black uppercase text-xs tracking-widest">Elite Explorer</p>
            </div>
            <p className="text-slate-500 text-[10px] font-bold mt-4 uppercase tracking-widest">Membro desde {user.memberSince}</p>
            {user.referralCode && (
              <p className="text-primary text-[10px] font-bold mt-2 uppercase tracking-widest">Código: {user.referralCode}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-center px-6 mb-10 gap-4">
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-surface-dark border border-primary/10 w-full max-w-[200px]">
            <span className="text-primary font-black text-3xl tracking-tighter">{user.points.toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Mov Coins</span>
          </div>

          {!user.usedReferralCode && (
            <div className="w-full max-w-[320px] bg-primary/5 border border-primary/20 rounded-2xl p-4 mt-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3 text-center">Possui um código de indicação?</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="DIGITE O CÓDIGO"
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                  className="flex-1 bg-black/40 border border-primary/20 rounded-xl px-3 py-2 text-xs font-bold uppercase outline-none focus:border-primary transition-all"
                />
                <button
                  onClick={handleApplyReferral}
                  disabled={isValidating || !referralInput}
                  className="bg-primary text-background-dark px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:brightness-110 disabled:opacity-50 transition-all font-display"
                >
                  {isValidating ? '...' : 'Validar'}
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="px-4 space-y-2">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 px-4 pb-2">Configurações</h3>
          {[
            { label: 'Meus Dados', icon: UserIcon, onClick: () => setShowUserData(true) },
            { label: 'Preferências', icon: Settings, onClick: () => setShowPreferences(true) },
            { label: 'Central de Ajuda', icon: HelpCircle, onClick: () => setShowHelp(true) },
          ].map(item => (
            <button key={item.label} onClick={item.onClick} className="w-full flex items-center gap-4 hover:bg-primary/5 p-4 rounded-2xl transition-all group">
              <div className="size-12 rounded-xl bg-surface-dark text-primary flex items-center justify-center border border-primary/10 group-hover:border-primary/30 transition-all"><item.icon className="size-6" /></div>
              <p className="flex-1 text-left font-bold uppercase tracking-tight text-sm">{item.label}</p>
              <ChevronRight className="size-5 text-slate-600" />
            </button>
          ))}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-4 hover:bg-red-500/5 p-4 rounded-2xl transition-all group mt-4"
          >
            <div className="size-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20 group-hover:border-red-500/40 transition-all"><LogOut className="size-6" /></div>
            <p className="flex-1 text-left font-black uppercase tracking-tight text-sm text-red-500">Sair da Arena</p>
          </button>
        </div>

        <AnimatePresence>
          {showUserData && (
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowUserData(false)}
                className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="relative w-full max-w-lg bg-surface-dark border-t sm:border border-primary/20 rounded-t-3xl sm:rounded-3xl p-8 flex flex-col"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Meus Dados</h3>
                  <button onClick={() => setShowUserData(false)} className="p-2 text-slate-500 hover:text-white"><Zap className="size-6 rotate-45" /></button>
                </div>

                <div className="space-y-6">
                  {[
                    { label: 'Nome', value: user.name, icon: UserIcon },
                    { label: 'E-mail', value: user.email, icon: Mail },
                    { label: 'Telefone', value: user.phone || 'Não informado', icon: Bell },
                    { label: 'CPF', value: user.cpf || 'Não informado', icon: FileText },
                    { label: 'Membro desde', value: user.memberSince, icon: Calendar },
                  ].map(field => (
                    <div key={field.label} className="flex items-center gap-4 p-4 rounded-2xl bg-black/20 border border-white/5">
                      <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><field.icon className="size-5" /></div>
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{field.label}</p>
                        <p className="font-bold text-slate-100">{field.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setShowUserData(false)}
                  className="w-full mt-8 py-5 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest shadow-lg shadow-primary/10"
                >
                  Fechar
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLogoutConfirm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLogoutConfirm(false)}
                className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full max-w-sm bg-surface-dark border border-primary/20 rounded-3xl p-8 flex flex-col items-center text-center"
              >
                <div className="size-20 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mb-6">
                  <LogOut className="size-10" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Deseja Sair?</h3>
                <p className="text-slate-400 text-sm mb-8">Sua jornada é incrível, mas se precisar sair, estaremos aqui quando voltar.</p>

                <div className="flex flex-col w-full gap-3">
                  <button
                    onClick={async () => {
                      await supabase.auth.signOut();
                      setShowLogoutConfirm(false);
                      navigate('/login');
                    }}
                    className="w-full py-4 bg-red-500 text-white font-black rounded-xl uppercase tracking-widest shadow-lg shadow-red-500/10 text-center"
                  >
                    Sair Agora
                  </button>
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="w-full py-4 bg-white/5 text-slate-400 font-black rounded-xl uppercase tracking-widest hover:bg-white/10 transition-colors"
                  >
                    Continuar Treinando
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showPreferences && (
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowPreferences(false)}
                className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                className="relative w-full max-w-lg bg-surface-dark border-t sm:border border-primary/20 rounded-t-3xl sm:rounded-3xl p-8 flex flex-col"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Preferências</h3>
                  <button onClick={() => setShowPreferences(false)} className="p-2 text-slate-500 hover:text-white"><X className="size-6" /></button>
                </div>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-bold uppercase tracking-tight text-sm">Modo Escuro</h4>
                      <p className="text-slate-500 text-[10px] uppercase font-bold mt-1 tracking-widest">Tema escuro global</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-bold uppercase tracking-tight text-sm">Notificações</h4>
                      <p className="text-slate-500 text-[10px] uppercase font-bold mt-1 tracking-widest">Alertas e novidades</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showHelp && (
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowHelp(false)}
                className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                className="relative w-full max-w-lg bg-surface-dark border-t sm:border border-primary/20 rounded-t-3xl sm:rounded-3xl p-8 flex flex-col"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Central de Ajuda</h3>
                  <button onClick={() => setShowHelp(false)} className="p-2 text-slate-500 hover:text-white"><X className="size-6" /></button>
                </div>
                <div className="space-y-4">
                  <p className="text-slate-400 text-sm">Precisa de ajuda com o aplicativo Move Arena? Nossa equipe está pronta para te atender.</p>
                  <button className="w-full py-4 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest shadow-lg shadow-primary/10 hover:brightness-110 flex items-center justify-center gap-2 mt-4">
                    <Mail className="size-5" /> Contatar Suporte
                  </button>
                  <button className="w-full py-4 bg-emerald-500 text-white font-black rounded-2xl uppercase tracking-widest shadow-lg shadow-emerald-500/10 hover:brightness-110 flex items-center justify-center gap-2 mt-2">
                    WhatsApp
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
};

const TeacherDashboard = () => (
  <PageWrapper>
    <div className="bg-background-dark text-slate-100 min-h-screen pb-32">
      <header className="sticky top-0 z-30 bg-background-dark/80 backdrop-blur-md border-b border-primary/10 p-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/10"><Trophy className="text-background-dark size-6" /></div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-tight">Move Arena</h1>
              <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Painel do Professor</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2.5 rounded-xl bg-primary/5 text-primary border border-primary/10"><Bell className="size-6" /><span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-background-dark" /></button>
            <div className="size-11 rounded-xl border-2 border-primary/30 p-0.5 shadow-lg shadow-primary/5"><img src={MOCK_TEACHER.avatar} className="rounded-lg h-full w-full object-cover" alt="" /></div>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Alunos', val: '1,284', trend: '+12%', icon: Users },
            { label: 'Presenças', val: '86', trend: 'Hoje', icon: CheckCircle2 },
            { label: 'Aulas Ativas', val: '12', trend: 'AGORA', icon: Zap },
            { label: 'Arena Points', val: '45k', trend: 'Distrib.', icon: Award },
          ].map(kpi => (
            <div key={kpi.label} className="bg-surface-dark p-6 rounded-2xl border border-primary/5 relative overflow-hidden group hover:border-primary/20 transition-all">
              <div className="relative z-10 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{kpi.label}</span>
                  <div className="size-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary/50"><kpi.icon className="size-4" /></div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tighter">{kpi.val}</span>
                  <span className={cn("text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md", kpi.trend === 'AGORA' ? "bg-primary/10 text-primary animate-pulse" : "bg-green-500/10 text-green-400")}>{kpi.trend}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
            <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><Users className="text-primary size-7" /> Gestão de Alunos</h2>
            <div className="relative flex-1 md:max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 size-5" />
              <input className="w-full bg-surface-dark border border-primary/10 rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" placeholder="Buscar aluno pelo nome ou CPF..." />
            </div>
          </div>
          <div className="bg-surface-dark rounded-2xl border border-primary/10 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-primary/5">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Aluno / Atividade</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {[
                    { name: 'Ricardo Santos', class: 'Cross Training', time: '08:30', status: 'Presente', img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=100&h=100&auto=format&fit=crop' },
                    { name: 'Mariana Lopes', class: 'HIIT', time: '10:00', status: 'Aguardando', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&h=100&auto=format&fit=crop' },
                    { name: 'Carlos Eduardo', class: 'Musculação', time: '11:15', status: 'Presente', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&h=100&auto=format&fit=crop' },
                  ].map(student => (
                    <tr key={student.name} className="hover:bg-primary/[0.02] transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <img src={student.img} className="h-12 w-12 rounded-xl object-cover border-2 border-primary/20 shadow-lg" alt="" />
                          <div>
                            <p className="font-black uppercase tracking-tight text-sm">{student.name}</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{student.class} • {student.time}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={cn("inline-flex items-center gap-1.5 py-1.5 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest border", student.status === 'Presente' ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-slate-500/10 text-slate-400 border-slate-500/20")}>
                          <div className={cn("size-1.5 rounded-full", student.status === 'Presente' ? "bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]" : "bg-slate-400")} />
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button className="px-5 py-2.5 bg-primary text-background-dark hover:brightness-110 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-primary/10">Validar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-background-dark/95 backdrop-blur-xl border-t border-primary/10 px-6 pb-10 pt-4 z-40">
        <div className="max-w-md mx-auto flex justify-between items-end">
          <button className="flex flex-col items-center gap-2 text-primary relative">
            <motion.div layoutId="teacher-nav-glow" className="absolute -top-3 size-8 bg-primary/20 blur-xl rounded-full" />
            <LayoutDashboard className="size-6 fill-current" />
            <span className="text-[9px] font-black uppercase tracking-widest">Painel</span>
          </button>
          <button className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors"><Users className="size-6" /><span className="text-[9px] font-black uppercase tracking-widest">Alunos</span></button>
          <div className="relative -top-8">
            <button className="bg-primary text-background-dark h-16 w-16 rounded-2xl shadow-2xl shadow-primary/20 flex items-center justify-center ring-8 ring-background-dark hover:scale-110 active:scale-95 transition-all">
              <QrCode className="size-8" />
            </button>
          </div>
          <button className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors"><Calendar className="size-6" /><span className="text-[9px] font-black uppercase tracking-widest">Agenda</span></button>
          <button className="flex flex-col items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors"><Settings className="size-6" /><span className="text-[9px] font-black uppercase tracking-widest">Config</span></button>
        </div>
      </nav>
    </div>
  </PageWrapper>
);

const TeacherRegistrationForm = ({ onClose }: { onClose: () => void }) => {
  const [formData, setFormData] = useState({ name: '', email: '', cpf: '', cref: '', specialty: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            cpf: formData.cpf,
            cref: formData.cref,
            specialty: formData.specialty,
            ownReferralCode: generateReferralCode(formData.name),
            role: 'teacher',
          }
        }
      });

      if (error) throw error;

      alert("Professor cadastrado com sucesso!");
      onClose();
    } catch (err: any) {
      alert("Erro ao cadastrar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-3">
        {['Nome Completo', 'E-mail', 'CPF', 'CREF', 'Especialidade', 'Senha'].map(label => {
          const fieldMap: Record<string, keyof typeof formData> = {
            'Nome Completo': 'name',
            'E-mail': 'email',
            'CPF': 'cpf',
            'CREF': 'cref',
            'Especialidade': 'specialty',
            'Senha': 'password'
          };
          const field = fieldMap[label];
          return (
            <div key={label} className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">{label}</label>
              <input
                type={label === 'Senha' ? 'password' : 'text'}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 focus:border-primary outline-none transition-all"
                required
                value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
              />
            </div>
          );
        })}
      </div>
      <button type="submit" disabled={loading} className="w-full py-4 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest hover:brightness-110 mt-4 shadow-lg shadow-primary/10 disabled:opacity-50">
        {loading ? 'Cadastrando...' : 'Cadastrar Professor'}
      </button>
    </form>
  );
};

const StudentRegistrationForm = ({ onClose }: { onClose: () => void }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', cpf: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            cpf: formData.cpf,
            phone: formData.phone,
            ownReferralCode: generateReferralCode(formData.name),
            role: 'student',
          }
        }
      });

      if (error) throw error;

      alert("Aluno cadastrado com sucesso!");
      onClose();
    } catch (err: any) {
      alert("Erro ao cadastrar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-3">
        {['Nome', 'E-mail', 'Telefone', 'CPF', 'Senha'].map(label => {
          const fieldMap: Record<string, keyof typeof formData> = {
            'Nome': 'name',
            'E-mail': 'email',
            'Telefone': 'phone',
            'CPF': 'cpf',
            'Senha': 'password'
          };
          const field = fieldMap[label];
          return (
            <div key={label} className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">{label}</label>
              <input
                type={label === 'Senha' ? 'password' : 'text'}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 focus:border-primary outline-none transition-all"
                required
                value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
              />
            </div>
          );
        })}
      </div>
      <button type="submit" disabled={loading} className="w-full py-4 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest hover:brightness-110 mt-4 shadow-lg shadow-primary/10 disabled:opacity-50">
        {loading ? 'Cadastrando...' : 'Cadastrar Aluno'}
      </button>
    </form>
  );
};

const PrizeRegistrationForm = ({ onClose, onAddReward, initialData }: { onClose: () => void, onAddReward: (r: any) => void, initialData?: any }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    cost: initialData?.cost?.toString() || '',
    imageUrl: initialData?.image || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddReward({
      id: initialData?.id || `reward_${Date.now()}`,
      name: formData.name,
      description: formData.description,
      cost: parseInt(formData.cost) || 0,
      image: formData.imageUrl,
    });
    alert(initialData ? "Prêmio atualizado!" : "Prêmio cadastrado!");
    onClose();
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-3">
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nome do Prêmio</label>
          <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 focus:border-primary outline-none transition-all" required />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Descrição</label>
          <input type="text" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 focus:border-primary outline-none transition-all" required />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Custo (Mov Coins)</label>
          <input type="number" value={formData.cost} onChange={e => setFormData({ ...formData, cost: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 focus:border-primary outline-none transition-all" required />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">URL da Imagem</label>
          <input type="url" value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 focus:border-primary outline-none transition-all" required />
        </div>
      </div>
      <button type="submit" className="w-full py-4 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest hover:brightness-110 mt-4 shadow-lg shadow-primary/10">
        {initialData ? "Atualizar Prêmio" : "Cadastrar Prêmio"}
      </button>
    </form>
  );
};

const ReportsChart = () => {
  const data = [
    { name: 'Jan', usuarios: 400, pontos: 2400 },
    { name: 'Fev', usuarios: 300, pontos: 1398 },
    { name: 'Mar', usuarios: 200, pontos: 9800 },
    { name: 'Abr', usuarios: 278, pontos: 3908 },
    { name: 'Mai', usuarios: 189, pontos: 4800 },
    { name: 'Jun', usuarios: 239, pontos: 3800 },
  ];
  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <Line type="monotone" dataKey="usuarios" stroke="#ffd900" strokeWidth={3} />
          <CartesianGrid stroke="#ffffff10" strokeDasharray="5 5" />
          <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
          <YAxis stroke="#64748b" fontSize={10} />
          <RechartsTooltip contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#ffd90020' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const AdminRewardsTab = ({ rewards, setRewards, onAddClick, onEditClick }: { rewards: any[], setRewards: React.Dispatch<React.SetStateAction<any[]>>, onAddClick: () => void, onEditClick: (reward: any) => void }) => {
  const handleRemove = (id: string) => {
    if (window.confirm("Deseja mesmo remover este prêmio?")) {
      setRewards(prev => prev.filter(r => r.id !== id));
    }
  };

  return (
    <div className="bg-surface-dark rounded-[40px] border border-primary/5 p-8 shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-black uppercase tracking-tight">Gerenciar Prêmios</h3>
        <button onClick={onAddClick} className="bg-primary text-background-dark px-4 py-2 flex items-center gap-2 rounded-xl font-black uppercase tracking-widest text-xs hover:brightness-110">
          <Plus className="size-4" /> Add Prêmio
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {rewards.map(reward => (
          <div key={reward.id} className="bg-black/40 rounded-2xl p-4 border border-white/5 relative group">
            <button onClick={() => onEditClick(reward)} className="absolute top-2 right-12 bg-blue-500 text-white p-2 rounded-lg z-10 hover:bg-blue-600 transition-colors"><Settings className="size-4" /></button>
            <button onClick={() => handleRemove(reward.id)} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg z-10 hover:bg-red-600 transition-colors"><X className="size-4" /></button>
            <img src={reward.image} alt={reward.name} className="w-full h-32 object-cover rounded-xl mb-3 opacity-60" />
            <h4 className="font-bold text-sm uppercase tracking-tight mb-1">{reward.name}</h4>
            <p className="text-primary font-black">{reward.cost} MOV</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminSettingsTab = () => {
  const [settings, setSettings] = useState({
    maintenance: false,
    registrations: true,
    notifications: true
  });

  return (
    <div className="bg-surface-dark rounded-[40px] border border-primary/5 p-8 shadow-2xl max-w-2xl">
      <h3 className="text-xl font-black uppercase tracking-tight mb-8">Configurações do Sistema</h3>
      <div className="space-y-6">
        {[
          { id: 'maintenance', label: 'Modo de Manutenção', desc: 'Desativa o acesso de alunos e professores ao app.' },
          { id: 'registrations', label: 'Cadastros Abertos', desc: 'Permite que novos alunos e professores se registrem livremente.' },
          { id: 'notifications', label: 'Notificações Push', desc: 'Habilita o envio global de notificações push.' }
        ].map(setting => (
          <div key={setting.id} className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5">
            <div>
              <h4 className="font-bold uppercase tracking-tight text-sm">{setting.label}</h4>
              <p className="text-slate-500 text-[10px] uppercase font-bold mt-1 tracking-widest">{setting.desc}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={(settings as any)[setting.id]} onChange={() => setSettings(s => ({ ...s, [setting.id]: !(s as any)[setting.id] }))} />
              <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminDashboard = ({ currentUser, registeredUsers, onRemoveUser, onRegister, rewards, setRewards }: { currentUser: User, registeredUsers: User[], onRemoveUser: (email: string) => void, onRegister: (userData: any) => void, rewards: any[], setRewards: React.Dispatch<React.SetStateAction<any[]>> }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [showModal, setShowModal] = useState<string | null>(null);
  const [editingPrize, setEditingPrize] = useState<any>(null);

  const [usersList, setUsersList] = useState<any[]>([]);

  useEffect(() => {
    setUsersList(registeredUsers.map(u => ({
      ...u,
      role: u.role === 'teacher' ? 'Professor' : u.role === 'admin' ? 'Admin' : 'Aluno',
      status: 'Ativo'
    })));
  }, [registeredUsers]);

  const stats = [
    {
      label: 'Total de Alunos',
      val: usersList.filter(u => u.role === 'Aluno').length.toString(),
      icon: Users2,
      color: 'text-blue-500'
    },
    {
      label: 'Pontos dos Alunos',
      val: usersList.filter(u => u.role === 'Aluno').reduce((acc, curr) => acc + curr.points, 0).toLocaleString(),
      icon: Zap,
      color: 'text-yellow-500'
    },
    {
      label: 'Alunos Ativos',
      val: usersList.filter(u => u.role === 'Aluno' && u.status === 'Ativo').length.toString(),
      icon: CheckCircle2,
      color: 'text-emerald-500'
    },
    { label: 'Resgates Pendentes', val: '0', icon: ShoppingBag, color: 'text-primary' },
  ];

  const [editingUser, setEditingUser] = useState<any>(null);

  const handleAction = (action: string) => {
    setShowModal(action);
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, we'd update the backend. Here we update local state.
    setUsersList(prev => prev.map(u => u.email === editingUser.email ? editingUser : u));
    setEditingUser(null);
    alert("Usuário atualizado com sucesso!");
  };

  return (
    <PageWrapper>
      <div className="min-h-screen bg-background-dark text-slate-100 flex flex-col lg:flex-row">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:flex flex-col w-72 bg-surface-dark border-r border-primary/10 p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="size-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <ShieldCheck className="text-background-dark size-6" />
            </div>
            <h2 className="text-xl font-black uppercase tracking-tighter">Admin Arena</h2>
          </div>

          <nav className="space-y-2 flex-1">
            {[
              { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
              { id: 'users', label: 'Usuários', icon: Users2 },
              { id: 'rewards', label: 'Prêmios', icon: ShoppingBag },
              { id: 'settings', label: 'Configurações', icon: Settings },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl transition-all font-bold uppercase tracking-tight text-sm",
                  activeTab === item.id ? "bg-primary text-background-dark" : "text-slate-500 hover:bg-white/5"
                )}
              >
                <item.icon className="size-5" />
                {item.label}
              </button>
            ))}
          </nav>

          <button onClick={async () => {
            await supabase.auth.signOut();
            navigate('/login');
          }} className="flex items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all font-bold uppercase tracking-tight text-sm text-left">
            <LogOut className="size-5" />
            Sair
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
          {/* Admin Modals */}
          <AnimatePresence>
            {showModal && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowModal(null)}
                  className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="relative w-full max-w-lg bg-surface-dark border border-primary/20 rounded-[40px] p-8 shadow-2xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-black uppercase tracking-tight">{showModal}</h3>
                    <button onClick={() => setShowModal(null)} className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white transition-colors">
                      <X className="size-6" />
                    </button>
                  </div>

                  {showModal === 'Cadastrar Professor' ? <TeacherRegistrationForm onClose={() => setShowModal(null)} /> :
                    showModal === 'Cadastrar Aluno' ? <StudentRegistrationForm onClose={() => setShowModal(null)} /> :
                      showModal === 'Cadastrar Prêmio' ? <PrizeRegistrationForm onClose={() => setShowModal(null)} onAddReward={(r) => setRewards(prev => [...prev, r])} /> :
                        showModal === 'Editar Prêmio' && editingPrize ? <PrizeRegistrationForm initialData={editingPrize} onClose={() => { setShowModal(null); setEditingPrize(null); }} onAddReward={(r) => setRewards(prev => prev.map(p => p.id === r.id ? r : p))} /> :
                          showModal === 'Relatórios' ? <ReportsChart /> : (
                            <div className="space-y-4">
                              <p className="text-slate-400 font-medium">Preencha os dados para prosseguir com a ação de <span className="text-primary font-bold">{showModal}</span>.</p>
                              <div className="space-y-3">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nome / Título</label>
                                  <input type="text" className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:border-primary outline-none transition-all" placeholder="Digite aqui..." />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Descrição / Detalhes</label>
                                  <textarea className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:border-primary outline-none transition-all h-32 resize-none" placeholder="Informações adicionais..." />
                                </div>
                              </div>
                              <button
                                onClick={() => {
                                  alert("Ação processada com sucesso!");
                                  setShowModal(null);
                                }}
                                className="w-full py-5 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest shadow-lg shadow-primary/10 hover:brightness-110 transition-all mt-4"
                              >
                                Confirmar {showModal}
                              </button>
                            </div>
                          )}
                </motion.div>
              </div>
            )}

            {editingUser && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setEditingUser(null)}
                  className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="relative w-full max-w-lg bg-surface-dark border border-primary/20 rounded-[40px] p-8 shadow-2xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-black uppercase tracking-tight">Ajustar Usuário</h3>
                    <button onClick={() => setEditingUser(null)} className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white transition-colors">
                      <X className="size-6" />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateUser} className="space-y-4">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nome</label>
                        <input
                          type="text"
                          value={editingUser.name}
                          onChange={e => setEditingUser({ ...editingUser, name: e.target.value })}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:border-primary outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Pontos</label>
                        <input
                          type="number"
                          value={editingUser.points}
                          onChange={e => setEditingUser({ ...editingUser, points: parseInt(e.target.value) })}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:border-primary outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Status</label>
                        <select
                          value={editingUser.status}
                          onChange={e => setEditingUser({ ...editingUser, status: e.target.value })}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:border-primary outline-none transition-all appearance-none"
                        >
                          <option value="Ativo">Ativo</option>
                          <option value="Inativo">Inativo</option>
                          <option value="Pendente">Pendente</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-5 bg-primary text-background-dark font-black rounded-2xl uppercase tracking-widest shadow-lg shadow-primary/10 hover:brightness-110 transition-all mt-4"
                    >
                      Salvar Alterações
                    </button>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tighter mb-1">Painel de Controle</h1>
              <p className="text-slate-500 font-medium">Bem-vindo de volta, {currentUser.name}.</p>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-3 rounded-xl bg-surface-dark border border-primary/10 text-slate-400 hover:text-primary transition-all relative">
                <Bell className="size-6" />
                <span className="absolute top-2 right-2 size-2 bg-primary rounded-full" />
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-black uppercase tracking-tight">{currentUser.name}</p>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-widest">Super Admin</p>
                </div>
                <img src={currentUser.avatar || MOCK_ADMIN.avatar} className="size-12 rounded-xl object-cover border-2 border-primary/20" alt="Admin" />
              </div>
            </div>
          </header>

          {activeTab === 'overview' && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
                {stats.map(stat => (
                  <div key={stat.label} className="bg-surface-dark p-6 rounded-3xl border border-primary/5 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className={cn("p-3 rounded-2xl bg-black/40", stat.color)}>
                        <stat.icon className="size-6" />
                      </div>
                      <span className="text-emerald-500 text-xs font-bold">+12%</span>
                    </div>
                    <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">{stat.label}</p>
                    <h3 className="text-3xl font-black tracking-tighter">{stat.val}</h3>
                  </div>
                ))}
              </div>

              {/* Content Sections */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* User Summary */}
                <div className="xl:col-span-2 bg-surface-dark rounded-[40px] border border-primary/5 p-8 shadow-2xl">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black uppercase tracking-tight">Usuários do App</h3>
                    <button onClick={() => setActiveTab('users')} className="text-primary text-xs font-bold uppercase tracking-widest hover:underline">Ver Todos</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left border-b border-white/5">
                          <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Usuário</th>
                          <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Função</th>
                          <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Pontos</th>
                          <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                          <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {usersList.slice(0, 5).map(user => (
                          <tr key={user.email} className="group">
                            <td className="py-4">
                              <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-black/40 flex items-center justify-center font-black text-primary border border-primary/10">
                                  {user.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="text-sm font-bold">{user.name}</p>
                                  <p className="text-[10px] text-slate-500">{user.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4">
                              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-white/5 text-slate-400">
                                {user.role}
                              </span>
                            </td>
                            <td className="py-4">
                              <span className="text-xs font-bold text-primary">{user.points} MOV</span>
                            </td>
                            <td className="py-4">
                              <div className="flex items-center gap-2">
                                <div className={cn("size-1.5 rounded-full", user.status === 'Ativo' ? "bg-emerald-500" : "bg-yellow-500")} />
                                <span className="text-xs font-medium text-slate-400">{user.status}</span>
                              </div>
                            </td>
                            <td className="py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleEditUser(user)}
                                  className="p-2 rounded-lg hover:bg-white/5 text-slate-500 hover:text-primary transition-all"
                                >
                                  <Settings className="size-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Tem certeza que deseja remover o usuário ${user.name}?`)) {
                                      onRemoveUser(user.email);
                                    }
                                  }}
                                  className="p-2 rounded-lg hover:bg-white/5 text-slate-500 hover:text-red-500 transition-all"
                                >
                                  <X className="size-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Quick Actions / System Status */}
                <div className="space-y-8">
                  <div className="bg-surface-dark rounded-[40px] border border-primary/5 p-8 shadow-2xl">
                    <h3 className="text-xl font-black uppercase tracking-tight mb-6">Ações Rápidas</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'Cadastrar Aluno', icon: Plus },
                        { label: 'Cadastrar Professor', icon: GraduationCap },
                        { label: 'Cadastrar Prêmio', icon: ShoppingBag },
                        { label: 'Relatórios', icon: BarChart3 },
                        { label: 'Suporte', icon: HelpCircle },
                      ].map(action => (
                        <button
                          key={action.label}
                          onClick={() => handleAction(action.label)}
                          className="flex flex-col items-center gap-3 p-4 rounded-3xl bg-black/40 border border-white/5 hover:border-primary/30 transition-all group"
                        >
                          <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-background-dark transition-all">
                            <action.icon className="size-5" />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-300">{action.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-[40px] p-8 text-background-dark shadow-2xl shadow-primary/20">
                    <h3 className="text-xl font-black uppercase tracking-tight mb-2">Arena Status</h3>
                    <p className="text-background-dark/70 text-xs font-bold uppercase tracking-widest mb-6">Servidores Operacionais</p>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm font-black uppercase tracking-tight">
                        <span>Uptime</span>
                        <span>99.9%</span>
                      </div>
                      <div className="w-full h-2 bg-background-dark/20 rounded-full overflow-hidden">
                        <div className="w-[99%] h-full bg-background-dark" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <div className="bg-surface-dark rounded-[40px] border border-primary/5 p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black uppercase tracking-tight">Todos os Usuários</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-white/5">
                      <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Usuário</th>
                      <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Função</th>
                      <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Pontos</th>
                      <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                      <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {usersList.map(user => (
                      <tr key={user.email} className="group">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-black/40 flex items-center justify-center font-black text-primary border border-primary/10">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-bold">{user.name}</p>
                              <p className="text-[10px] text-slate-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-white/5 text-slate-400">
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className="text-xs font-bold text-primary">{user.points} MOV</span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <div className={cn("size-1.5 rounded-full", user.status === 'Ativo' ? "bg-emerald-500" : "bg-yellow-500")} />
                            <span className="text-xs font-medium text-slate-400">{user.status}</span>
                          </div>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEditUser(user)}
                              className="p-2 rounded-lg hover:bg-white/5 text-slate-500 hover:text-primary transition-all"
                            >
                              <Settings className="size-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Tem certeza que deseja remover o usuário ${user.name}?`)) {
                                  onRemoveUser(user.email);
                                }
                              }}
                              className="p-2 rounded-lg hover:bg-white/5 text-slate-500 hover:text-red-500 transition-all"
                            >
                              <X className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'rewards' && <AdminRewardsTab rewards={rewards} setRewards={setRewards} onAddClick={() => handleAction('Cadastrar Prêmio')} onEditClick={(prize) => { setEditingPrize(prize); handleAction('Editar Prêmio'); }} />}
          {activeTab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>
    </PageWrapper>
  );
};

const TeacherRegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cpf: '',
    cref: '',
    specialty: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.cpf || !formData.password) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            cpf: formData.cpf,
            cref: formData.cref,
            specialty: formData.specialty,
            ownReferralCode: generateReferralCode(formData.name),
            role: 'teacher',
          }
        }
      });

      if (error) throw error;

      navigate('/teacher-dashboard');
    } catch (err: any) {
      setError(err.message || 'Erro ao cadastrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="min-h-screen bg-background-dark flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-[540px] bg-surface-dark p-10 rounded-[40px] border border-primary/10 shadow-2xl relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full -ml-16 -mb-16 blur-3xl" />

          <div className="flex items-center mb-10 relative z-10">
            <Link to="/login" className="p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-all"><ArrowLeft className="size-6" /></Link>
            <h2 className="text-xl font-black uppercase tracking-widest flex-1 text-center pr-12 text-primary">Portal do Professor</h2>
          </div>

          <div className="text-center mb-10 relative z-10">
            <div className="inline-flex p-4 rounded-3xl bg-primary/10 text-primary mb-6 border border-primary/20">
              <GraduationCap className="size-10" />
            </div>
            <h1 className="text-white text-4xl font-black uppercase tracking-tighter mb-3 leading-none">Seja um Mentor</h1>
            <p className="text-slate-500 text-sm font-medium max-w-[300px] mx-auto">Transforme vidas através do esporte e ganhe visibilidade na Arena.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            {error && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest text-center">
                {error}
              </div>
            )}
            {[
              { label: 'Nome Completo', icon: UserIcon, placeholder: 'Como seus alunos te chamarão?', field: 'name' },
              { label: 'E-mail Profissional', icon: Mail, placeholder: 'contato@professor.com', field: 'email' },
              { label: 'CPF', icon: FileText, placeholder: '000.000.000-00', field: 'cpf' },
              { label: 'CREF / Registro', icon: FileText, placeholder: '000000-G/SP', field: 'cref' },
              { label: 'Especialidade', icon: Trophy, placeholder: 'Crossfit, Musculação, Yoga...', field: 'specialty' },
              { label: 'Senha', icon: Lock, placeholder: '••••••••', field: 'password', type: 'password' }
            ].map((field) => (
              <div key={field.label} className="flex flex-col w-full gap-2">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">{field.label}</p>
                <div className="relative flex items-center group">
                  <field.icon className="absolute left-4 size-5 text-slate-600 group-focus-within:text-primary transition-colors" />
                  <input
                    className="w-full rounded-2xl text-slate-100 bg-black/40 h-14 pl-12 pr-4 border border-white/5 focus:border-primary/50 outline-none transition-all placeholder:text-slate-700"
                    placeholder={field.placeholder}
                    type={field.type || "text"}
                    value={(formData as any)[field.field]}
                    onChange={(e) => handleInputChange(field.field, e.target.value)}
                  />
                </div>
              </div>
            ))}

            <div className="pt-4">
              <button type="submit" disabled={loading} className="w-full bg-primary hover:brightness-110 text-background-dark font-black py-5 rounded-2xl text-lg transition-all flex items-center justify-center gap-3 uppercase tracking-[0.15em] shadow-xl shadow-primary/20 disabled:opacity-50">
                {loading ? 'Solicitando...' : <>Solicitar Acesso <CheckCircle2 className="size-6" /></>}
              </button>
            </div>

            <div className="text-center pt-6">
              <p className="text-slate-600 text-xs font-bold uppercase tracking-widest leading-relaxed">
                Sua solicitação será analisada por nossa equipe técnica em até <span className="text-primary">48 horas úteis</span>.
              </p>
            </div>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};

// --- Main App ---

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loadingApp, setLoadingApp] = useState(true);

  // Keep mock users array around just so other dependent features don't break instantly, but remove auth ties.
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('arena_users');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('arena_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  // Supabase Auth Integration
  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        const metadata = session.user.user_metadata;
        setCurrentUser({
          id: session.user.id,
          name: profile?.name || metadata?.name || '',
          email: session.user.email || '',
          role: profile?.role || metadata?.role || 'student',
          points: profile?.points ?? (metadata?.points || 0),
          avatar: profile?.avatar || metadata?.avatar || '',
          referralCode: profile?.user_referral_code || metadata?.ownReferralCode || '',
          usedReferralCode: profile?.used_referral_code || false,
          memberSince: profile?.created_at
            ? new Date(profile.created_at).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
            : (metadata?.memberSince || new Date().toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }))
        } as User);
      }
      setLoadingApp(false);
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        // We might want to fetch profile here too for consistency, 
        // but for now let's hope the initial load or updates handle it.
        // Actually, for real-time updates of points/referral status, we should fetch.
        const fetchProfile = async () => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          const metadata = session.user.user_metadata;
          setCurrentUser({
            id: session.user.id,
            name: profile?.name || metadata?.name || '',
            email: session.user.email || '',
            role: profile?.role || metadata?.role || 'student',
            points: profile?.points ?? (metadata?.points || 0),
            avatar: profile?.avatar || metadata?.avatar || '',
            referralCode: profile?.user_referral_code || metadata?.ownReferralCode || '',
            usedReferralCode: profile?.used_referral_code || false,
            memberSince: profile?.created_at
              ? new Date(profile.created_at).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
              : (metadata?.memberSince || new Date().toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }))
          } as User);
        };
        fetchProfile();
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch all profiles if the user is an admin
  useEffect(() => {
    const fetchAllProfiles = async () => {
      if (currentUser?.role === 'admin') {
        const { data, error } = await supabase
          .from('admin_profiles_view')
          .select('*');

        if (data) {
          const mappedUsers: User[] = data.map((p: any) => ({
            id: p.id,
            name: p.name || 'Sem Nome',
            email: p.email || 'N/A', // We might need to handle this
            role: p.role,
            points: p.points || 0,
            avatar: p.avatar || '',
            referralCode: p.user_referral_code || '',
            memberSince: new Date(p.created_at).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
          }));
          setRegisteredUsers(mappedUsers);
        }
      }
    };

    fetchAllProfiles();
  }, [currentUser]);

  const handleRegister = (newUser: User, skipLogin?: boolean) => {
    // Check for duplicates
    const isDuplicate = registeredUsers.some(u => u.email === newUser.email || u.cpf === newUser.cpf);
    if (isDuplicate) {
      return { success: false, message: 'CPF ou E-mail já cadastrado.' };
    }

    setRegisteredUsers(prev => [...prev, newUser]);
    return { success: true };
  };

  const handleRemoveUser = (email: string) => {
    setRegisteredUsers(prev => prev.filter(u => u.email !== email));
  };

  const handleUpdateUser = async (updatedUser: User) => {
    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.email === updatedUser.email ? updatedUser : u));

    // Update profiles table
    await supabase
      .from('profiles')
      .update({
        name: updatedUser.name,
        avatar: updatedUser.avatar,
        points: updatedUser.points,
        role: updatedUser.role
      })
      .eq('id', updatedUser.id);

    // Also update metadata in Supabase 
    await supabase.auth.updateUser({
      data: {
        name: updatedUser.name,
        avatar: updatedUser.avatar,
        points: updatedUser.points,
        role: updatedUser.role
      }
    });
  };

  const [rewards, setRewards] = useState<any[]>(() => {
    const saved = localStorage.getItem('arena_rewards');
    return saved ? JSON.parse(saved) : MOCK_REWARDS;
  });

  useEffect(() => {
    localStorage.setItem('arena_rewards', JSON.stringify(rewards));
  }, [rewards]);

  if (showSplash) {
    return <Splash onComplete={() => setShowSplash(false)} />;
  }

  if (loadingApp) {
    return <div className="min-h-screen bg-background-dark flex items-center justify-center text-primary font-bold">Carregando Arena...</div>;
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-background-dark text-slate-100 selection:bg-primary/30">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/home" element={<ProtectedRoute user={currentUser}><HomePage user={currentUser!} onUpdateUser={handleUpdateUser} /></ProtectedRoute>} />
            <Route path="/store" element={<ProtectedRoute user={currentUser}><StorePage user={currentUser!} rewards={rewards} /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute user={currentUser}><HistoryPage user={currentUser!} /></ProtectedRoute>} />
            <Route path="/ranking" element={<ProtectedRoute user={currentUser}><RankingPage user={currentUser!} registeredUsers={registeredUsers} /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute user={currentUser}><ProfilePage user={currentUser!} onUpdateUser={handleUpdateUser} /></ProtectedRoute>} />

            <Route path="/teacher-dashboard" element={<ProtectedRoute user={currentUser}><TeacherDashboard /></ProtectedRoute>} />
            <Route path="/teacher-register" element={<TeacherRegisterPage />} />
            <Route path="/admin-dashboard" element={<ProtectedRoute user={currentUser}><AdminDashboard currentUser={currentUser!} registeredUsers={registeredUsers} onRemoveUser={handleRemoveUser} onRegister={(user) => handleRegister(user, true)} rewards={rewards} setRewards={setRewards} /></ProtectedRoute>} />
          </Routes>
        </AnimatePresence>
        {currentUser && <BottomNav />}
      </div>
    </Router>
  );
}