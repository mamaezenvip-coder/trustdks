import {openInApp} from"@/lib/inAppBrowser";
import {useEffect, useState} from'react';
import {useNavigate, Link, useSearchParams} from'react-router-dom';
import {startGuestTrial} from'@/lib/guestTrial';
import {useAuth} from'@/contexts/AuthContext';
import {useCountry} from'@/contexts/CountryContext';
import {supabase} from'@/integrations/supabase/client';
import {Button} from'@/components/ui/button';
import {Input} from'@/components/ui/input';
import {Shield, Key, Loader2, Mail, Lock, UserPlus, LogIn, Eye, EyeOff, ArrowRight, MapPin, Music, HeartPulse, CalendarDays} from'lucide-react';
import mamaeZenLogo from'@/assets/mamae-zen-logo.png';
import {toast} from'sonner';
import welcomeImage from '@/assets/entry-mother-baby.webp.asset.json';
import EntryFeatures from '@/components/EntryFeatures';

import {checkRateLimit} from'@/utils/rateLimiter';
import HumanCheck from'@/components/HumanCheck';
import {lovable} from'@/integrations/lovable';

const normalizeLicenseKey = (key: string) =>
 key.trim().replace(/["'“”‘’`´\s]/g,'').replace(/[^a-zA-Z0-9-]/g,'').toUpperCase().slice(0, 50);

type AuthMode ='login'|'signup'|'license';

const Login = () => {
 const {user, loading} = useAuth();
 const {isUSA} = useCountry();
 const navigate = useNavigate();
 const [mode, setMode] = useState<AuthMode>('login');
 const [params] = useSearchParams();
 const [showAuth, setShowAuth] = useState(params.has('access'));
 useEffect(() => { if (params.has('access')) { setShowAuth(true); const a=params.get('access'); setMode(a === 'license' ? 'license' : a === 'signup' ? 'signup' : 'login'); setTimeout(()=>document.getElementById('account-access')?.scrollIntoView({block:'start'}),50); } }, [params]);
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [confirmPassword, setConfirmPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [isSubmitting, setIsSubmitting] = useState(false);
 const [licenseKey, setLicenseKey] = useState('');
 const [humanVerified, setHumanVerified] = useState(false);

 useEffect(() => {
 if (!loading && user) navigate('/', {replace: true});
}, [user, loading, navigate]);

 const handleSignUp = async () => {
 const {allowed, retryAfterMs} = checkRateLimit('login');
 if (!allowed) {
 const seconds = Math.ceil(retryAfterMs / 1000);
 toast.error(isUSA?`Too many attempts. Try again in ${seconds}s.`:`Muitas tentativas. Tente novamente em ${seconds}s.`);
 return;
}

 if (!email.trim() ||!password.trim()) {
 toast.error(isUSA?'Fill in all fields.':'Preencha todos os campos.');
 return;
}

 if (!humanVerified) {
 toast.error(isUSA?'Please confirm you are not a robot.':'Confirme que você não é um robô.');
 return;
}

 if (password!== confirmPassword) {
 toast.error(isUSA?'Passwords do not match.':'As senhas não coincidem.');
 return;
}

 if (password.length < 6) {
 toast.error(isUSA?'Password must be at least 6 characters.':'A senha deve ter pelo menos 6 caracteres.');
 return;
}

 setIsSubmitting(true);
 try {
 const {error} = await supabase.auth.signUp({
 email: email.trim(),
 password,
 options: {
 emailRedirectTo: window.location.origin,
},
});

 if (error) {
 toast.error(error.message);
} else {
 toast.success(
 isUSA
?'Account created! Check your email to confirm your Mamãe Zen account.':'Conta criada! Verifique seu e-mail para confirmar sua conta Mamãe Zen.',
 {duration: 8000}
);
 setMode('login');
 setPassword('');
 setConfirmPassword('');
}
} catch (e) {
 toast.error(isUSA?'Error creating account.':'Erro ao criar conta.');
} finally {
 setIsSubmitting(false);
}
};

 const handleLogin = async () => {
 const {allowed, retryAfterMs} = checkRateLimit('login');
 if (!allowed) {
 const seconds = Math.ceil(retryAfterMs / 1000);
 toast.error(isUSA?`Too many attempts. Try again in ${seconds}s.`:`Muitas tentativas. Tente novamente em ${seconds}s.`);
 return;
}

 if (!email.trim() ||!password.trim()) {
 toast.error(isUSA?'Fill in all fields.':'Preencha todos os campos.');
 return;
}

 if (!humanVerified) {
 toast.error(isUSA?'Please confirm you are not a robot.':'Confirme que você não é um robô.');
 return;
}

 setIsSubmitting(true);
 try {
 const {error} = await supabase.auth.signInWithPassword({
 email: email.trim(),
 password,
});

 if (error) {
 if (error.message.includes('Email not confirmed')) {
 toast.error(isUSA?'Please confirm your email first. Check your inbox.':'Confirme seu e-mail primeiro. Verifique sua caixa de entrada.');
} else {
 toast.error(isUSA?'Invalid email or password.':'E-mail ou senha inválidos.');
}
}
} catch (e) {
 toast.error(isUSA?'Login failed.':'Falha no login.');
} finally {
 setIsSubmitting(false);
}
};

 const handleForgotPassword = async () => {
 if (!email.trim()) {
 toast.error(isUSA?'Enter your email above first.':'Digite seu e-mail acima primeiro.');
 return;
}
 try {
 const {error} = await supabase.auth.resetPasswordForEmail(email.trim(), {
 redirectTo:`${window.location.origin}/reset-password`,
});
 if (error) {
 toast.error(error.message);
} else {
 toast.success(
 isUSA
?'Password reset link sent! Check your email.':'Link para redefinir a senha enviado! Verifique seu e-mail.',
 {duration: 8000}
);
}
} catch {
 toast.error(isUSA?'Error sending reset link.':'Erro ao enviar link.');
}
};

 const handleResendConfirmation = async () => {
 if (!email.trim()) {
 toast.error(isUSA?'Enter your email above first.':'Digite seu e-mail acima primeiro.');
 return;
}
 try {
 const {error} = await supabase.auth.resend({
 type:'signup',
 email: email.trim(),
 options: {emailRedirectTo: window.location.origin},
});
 if (error) {
 toast.error(error.message);
} else {
 toast.success(
 isUSA
?'Confirmation email resent.':'E-mail de confirmação reenviado.',
 {duration: 8000}
);
}
} catch {
 toast.error(isUSA?'Error resending email.':'Erro ao reenviar e-mail.');
}
};

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    try {
      const result = await lovable.auth.signInWithOAuth('google', {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(isUSA ? 'Google sign-in failed.' : 'Falha ao entrar com Google.');
        setIsSubmitting(false);
      }
    } catch {
      toast.error(isUSA ? 'Google sign-in failed.' : 'Falha ao entrar com Google.');
      setIsSubmitting(false);
    }
  };

 const saveLicenseKeyForLogin = () => {
  const normalizedKey = normalizeLicenseKey(licenseKey);
  if (!normalizedKey) return;
  sessionStorage.setItem('pending_license_key', normalizedKey);
  setLicenseKey(normalizedKey);
  toast.info(isUSA 
  ?'Key saved! Login or create account to activate.':'Chave salva! Faça login ou crie uma conta para ativar.');
  setMode('login');
 };

 if (loading) {
 return (
 <div className="min-h-screen bg-gradient-to-br from-[hsl(var(--bg-gradient-start))] via-[hsl(var(--bg-gradient-middle))] to-[hsl(var(--bg-gradient-end))] flex items-center justify-center">
 <div className="flex flex-col items-center gap-4">
 <div className="w-20 h-20 rounded-3xl overflow-hidden shadow-2xl shadow-primary/40 animate-pulse">
 <img src={mamaeZenLogo} alt="Mamãe Zen"className="w-full h-full object-cover"/>
 </div>
 </div>
 </div>
);
}

 return (
 <div className="healthtech entry-page min-h-screen bg-background text-foreground">
 <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 pb-8">
 <header className="flex items-center justify-between gap-4 py-5 border-b border-border">
 <div className="flex items-center gap-3">
 <img src={mamaeZenLogo} alt="" className="w-10 h-10 rounded-lg object-cover"/>
 <div><p className="font-semibold text-lg">Mamãe Zen</p><p className="text-xs text-muted-foreground">Cuidado que acompanha você</p></div>
 </div>
 <Button variant="ghost" className="shrink-0 text-sm" onClick={()=>{setShowAuth(true); setMode('login'); setTimeout(()=>document.getElementById('account-access')?.scrollIntoView({behavior:'smooth', block:'start'}),0);}}>{isUSA ? 'Sign in' : 'Entrar'}</Button>
 </header>
 <main>
 <section className="grid md:grid-cols-2 gap-5 md:gap-10 items-center pt-7 sm:pt-12 pb-8" aria-label="Conheça o Mamãe Zen">
 <div className="order-2 md:order-1">
 <p className="text-[11px] font-semibold tracking-[0.14em] text-primary mb-4">DA GRAVIDEZ AO DIA A DIA COM SEU BEBÊ</p>
 <h1 className="text-[32px] sm:text-5xl leading-[1.12] font-semibold tracking-tight">Cuidar, aprender e brincar.<br/><span className="text-primary">Tudo no Mamãe Zen.</span></h1>
 <p className="mt-5 text-base leading-7 text-muted-foreground">Uma plataforma multifuncional para acompanhar você da gravidez ao desenvolvimento da criança: encontre atendimento, entenda os primeiros cuidados, organize a rotina e compartilhe momentos de diversão.</p>
 <Button onClick={()=>{startGuestTrial(); navigate('/');}} className="mt-6 w-full sm:w-auto min-h-12 h-auto px-7 py-3 text-base font-semibold gap-3">{isUSA ? 'Start for Free' : 'Começar Gratuitamente'}<ArrowRight className="w-4 h-4"/></Button>
 <p className="mt-3 text-xs leading-5 text-muted-foreground">30 minutos para explorar · Sem cadastro ou cartão</p>
 <a href="#platform-features" className="inline-flex items-center gap-2 mt-5 text-sm underline underline-offset-4 text-foreground">Veja como cada ferramenta ajuda<ArrowRight className="w-3 h-3"/></a>
 </div>
 <div className="relative order-1 md:order-2 overflow-hidden rounded-2xl aspect-[3/2] md:aspect-[4/5] bg-card border border-border">
 <img src={welcomeImage.url} alt="Mãe e bebê compartilhando um momento de afeto" width="1200" height="800" className="w-full h-full object-cover object-[65%_center]" fetchPriority="high"/>
 <div className="absolute inset-0 entry-photo-fade pointer-events-none"/>
 <p className="absolute bottom-5 left-5 right-5 text-sm font-medium">Cada fase traz descobertas.<br/><span className="text-foreground/80 font-normal">Você não precisa encontrar tudo sozinha.</span></p>
 </div>
 </section>
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-4 border-y border-border py-5">
 {[[MapPin,'Hospitais e rotas'],[Music,'Músicas e vídeos'],[HeartPulse,'Primeiros cuidados'],[CalendarDays,'Gravidez e rotina']].map(([Icon,label])=>{const FeatureIcon=Icon as typeof MapPin;return <div key={String(label)} className="flex gap-2.5 items-center text-xs sm:text-sm"><FeatureIcon className="w-4 h-4 shrink-0 text-primary"/>{String(label)}</div>;})}
 </div>
 <EntryFeatures />
 <section aria-labelledby="try-title" className="rounded-2xl border border-primary/30 bg-card p-6 sm:p-10 text-center">
 <p className="text-xs font-semibold tracking-[0.14em] text-primary mb-3">CONHEÇA ANTES DE DECIDIR</p>
 <h2 id="try-title" className="text-2xl sm:text-3xl font-semibold tracking-tight">Veja o que faz sentido para a sua família.</h2>
 <p className="mx-auto max-w-xl mt-4 text-sm leading-7 text-muted-foreground">Explore os recursos por 30 minutos sem cadastro e sem pagamento. Ao terminar, você pode criar sua conta para continuar com 7 dias grátis. Depois, escolha se deseja um plano pago.</p>
 <Button onClick={()=>{startGuestTrial(); navigate('/');}} className="mt-5 min-h-12 w-full sm:w-auto px-7 gap-2">Experimentar o Mamãe Zen<ArrowRight className="w-4 h-4"/></Button>
 <p className="mt-4 text-xs leading-5 text-muted-foreground">Apoio educativo e ferramentas de organização. Não substitui avaliação, diagnóstico ou prescrição médica.</p>
 </section>
 </main>
 {showAuth && <section id="account-access" className="pt-8 scroll-mt-5">
 {/* Auth card */}
 <div className="w-full max-w-sm mx-auto rounded-2xl border border-border bg-card p-5 sm:p-6">
 <div className="space-y-5">
 
 {/* Card header */}
 <div className="flex flex-col items-center gap-3">
 <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg">
 <img src={mamaeZenLogo} alt="Mamãe Zen"className="w-full h-full object-cover"/>
 </div>
 <div className="text-center space-y-1">
 <h2 className="text-lg font-bold">
 <span className="text-foreground">Mamãe</span>{''}
 <span className="text-primary">Zen</span>
 </h2>
 <p className="text-sm text-muted-foreground">
 {mode ==='signup'? (isUSA?'Create your account':'Crie sua conta')
: mode ==='license'? (isUSA?'Activate license':'Ativar licença')
: (isUSA?'Access your account':'Acesse sua conta')}
 </p>
 </div>
 </div>

 {/* Mode tabs */}
 <div className="flex gap-1 p-1 rounded-xl bg-muted/30 border border-border/20">
 <Button
 onClick={() => setMode('login')}
 className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
 mode ==='login'?'bg-primary text-primary-foreground shadow-md':'text-muted-foreground hover:text-foreground'}`}
 >
 <LogIn className="w-3.5 h-3.5"/>
 {isUSA?'Login':'Entrar'}
 </Button>
 <Button
 onClick={() => setMode('signup')}
 className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
 mode ==='signup'?'bg-primary text-primary-foreground shadow-md':'text-muted-foreground hover:text-foreground'}`}
 >
 <UserPlus className="w-3.5 h-3.5"/>
 {isUSA?'Sign Up':'Criar Conta'}
 </Button>
 <Button
 onClick={() => setMode('license')}
 className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
 mode ==='license'?'bg-primary text-primary-foreground shadow-md':'text-muted-foreground hover:text-foreground'}`}
 >
 <Key className="w-3.5 h-3.5"/>
 {isUSA?'Key':'Chave'}
 </Button>
 </div>

          {/* Login / Signup form */}
          {(mode ==='login'|| mode ==='signup') && (
            <div className="space-y-3">
              <Button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isSubmitting}
                variant="outline"
                className="w-full h-13 rounded-xl bg-card hover:bg-card/80 border-border/40 text-foreground font-semibold gap-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {isUSA?'Continue with Google':'Continuar com Google'}
              </Button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/40"/>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    {isUSA?'or with email':'ou com e-mail'}
                  </span>
                </div>
              </div>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
                <Input
                  type="email"placeholder={isUSA?'Your email':'Seu e-mail'}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="h-13 rounded-xl bg-muted/20 border-border/40 pl-12 text-sm focus:border-primary/50"/>
              </div>
 <div className="relative">
 <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
 <Input
 type={showPassword?'text':'password'}
 placeholder={isUSA?'Password':'Senha'}
 value={password}
 onChange={e => setPassword(e.target.value)}
 className="h-13 rounded-xl bg-muted/20 border-border/40 pl-12 pr-12 text-sm focus:border-primary/50"/>
 <Button
 type="button"onClick={() => setShowPassword(!showPassword)}
 className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
 {showPassword? <EyeOff className="w-4 h-4"/>: <Eye className="w-4 h-4"/>}
 </Button>
 </div>
 {mode ==='signup'&& (
 <p className="text-[11px] text-muted-foreground/80 leading-relaxed px-1">
 {isUSA
?'Use at least 6 characters. We recommend mixing uppercase, lowercase letters, numbers and symbols (e.g. Mamae@2026).':'Use no mínimo 6 caracteres. Recomendamos misturar letras maiúsculas, minúsculas, números e símbolos (ex: Mamae@2026).'}
 </p>
)}
 {mode ==='signup'&& (
 <div className="relative">
 <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
 <Input
 type={showPassword?'text':'password'}
 placeholder={isUSA?'Confirm password':'Confirmar senha'}
 value={confirmPassword}
 onChange={e => setConfirmPassword(e.target.value)}
 className="h-13 rounded-xl bg-muted/20 border-border/40 pl-12 text-sm focus:border-primary/50"/>
 </div>
)}
 <HumanCheck verified={humanVerified} onVerify={setHumanVerified} />
 <Button
 onClick={mode ==='signup'? handleSignUp: handleLogin}
 disabled={isSubmitting}
 className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-70 gap-3"size="lg">
 {isSubmitting? (
 <Loader2 className="w-5 h-5 animate-spin"/>
): mode ==='signup'? (
 <UserPlus className="w-5 h-5"/>
): (
 <LogIn className="w-5 h-5"/>
)}
 {isSubmitting 
? (isUSA?'Loading...':'Carregando...') 
: mode ==='signup'? (isUSA?'Create Account':'Criar Conta')
: (isUSA?'Sign In':'Entrar')}
 </Button>

 {mode ==='login'&& (
 <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1">
 <Button
 type="button"onClick={handleForgotPassword}
 variant="link"size="sm"
 className="h-auto p-0 gap-2 text-sm font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary hover:decoration-primary">
 <Key className="w-4 h-4"/>{isUSA?'Forgot password?':'Esqueci minha senha'}
 </Button>
 <Button
 type="button"onClick={handleResendConfirmation}
 variant="link"size="sm"
 className="h-auto p-0 text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">
 {isUSA?'Resend confirmation':'Reenviar confirmação'}
 </Button>
 </div>
)}

 {mode ==='signup'&& (
 <p className="text-center text-[11px] text-muted-foreground/70 leading-relaxed">
 {isUSA 
?'You will receive a confirmation email to activate your Mamãe Zen account':'Você receberá um e-mail para confirmar sua conta Mamãe Zen'}
 </p>
)}
 </div>
)}

 {/* License key form */}
 {mode ==='license'&& (
 <div className="space-y-3">
  <p className="text-xs text-muted-foreground text-center">
 {isUSA 
  ?'Paste your key here. It will be activated automatically after login.':'Cole sua chave aqui. Ela será ativada automaticamente depois do login.'}
 </p>
 <div className="relative">
 <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
 <Input
  placeholder={isUSA ? "Enter your license key" : "Digite sua chave de licença"}value={licenseKey}
  onChange={e => setLicenseKey(normalizeLicenseKey(e.target.value))}
 maxLength={50}
 className="h-13 rounded-xl bg-muted/20 border-border/40 pl-12 font-mono tracking-wider text-sm focus:border-primary/50"/>
 </div>
 <Button
  onClick={saveLicenseKeyForLogin}
 disabled={!licenseKey.trim()}
 className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl gap-3 text-base">
 <Key className="w-5 h-5"/>
 {isUSA?'Save Key & Login':'Salvar Chave & Entrar'}
 </Button>

 <div className="relative py-1">
 <div className="absolute inset-0 flex items-center">
 <span className="w-full border-t border-border/40"/>
 </div>
 <div className="relative flex justify-center text-[10px] uppercase">
 <span className="bg-background px-2 text-muted-foreground">
 {isUSA?"Don't have a key?":'Não tem chave?'}
 </span>
 </div>
 </div>

 <a
 href="https://pay.cakto.com.br/c88zju2_683076" onClick={(e) => {e.preventDefault(); openInApp("https://pay.cakto.com.br/c88zju2_683076","Pagamento Mamãe Zen");}} className="flex items-center justify-center gap-3 w-full h-14 rounded-xl font-bold text-base text-foreground bg-gradient-to-r from-primary to-primary hover:from-primary/90 hover:to-primary/90 shadow-[0_0_25px_hsl(330_100%_60%/0.55)] transition-all">
 <Key className="w-5 h-5"/>
 {isUSA?'Buy Premium License':'Comprar Licença Premium'}
 </a>
 </div>
)}
 </div>

 {/* Security badge & country */}
 <div className="flex items-center justify-between px-2 mt-4">
 <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/50">
 <Shield className="w-3 h-3"/>
 <span>{isUSA?'Secure login':'Login seguro'}</span>
 </div>
 <div className="rounded-xl bg-card/20 backdrop-blur-sm border border-border/10 px-2 py-0.5">
 
 </div>
 </div>
 </div>
 </section>}
 </div>

 {/* Footer */}
 <div className="relative z-10 pb-6 px-6 text-center space-y-1.5">
 <p className="text-[9px] text-muted-foreground/30">
 {isUSA?'By signing up you agree to our terms and the ':'Ao criar conta você concorda com nossos termos e a '}
 <Link to="/privacy" className="text-primary underline underline-offset-2">
 {isUSA?'Privacy Policy':'Política de Privacidade'}
 </Link>
 </p>
 <p className="text-[9px] text-muted-foreground/40 font-medium">
 © {new Date().getFullYear()} Mamãe Zen
 </p>
 </div>
 </div>
);
};

export default Login;
