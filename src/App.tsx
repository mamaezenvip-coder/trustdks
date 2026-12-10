import { useEffect, useState } from 'react';
import { trackStep } from '@/lib/funnel';
import {Toaster} from"@/components/ui/toaster";
import InAppBrowser from"@/components/InAppBrowser";
import {Toaster as Sonner} from"@/components/ui/sonner";
import {TooltipProvider} from"@/components/ui/tooltip";
import {QueryClient, QueryClientProvider} from"@tanstack/react-query";
import {BrowserRouter, Routes, Route, Navigate, useLocation} from"react-router-dom";
import {CountryProvider} from"@/contexts/CountryContext";
import {ThemeProvider} from"@/contexts/ThemeContext";
import {AuthProvider, useAuth} from"@/contexts/AuthContext";
import {useCacheCleanup} from"@/hooks/useCacheCleanup";
import Index from"./pages/Index";
import NotFound from"./pages/NotFound";
import Privacy from"./pages/Privacy";
import Login from"./pages/Login";
import ResetPassword from"./pages/ResetPassword";
import Install from './pages/Install';
import {lazy, Suspense} from "react";
const Admin = lazy(() => import("./pages/Admin"));
import SupportChat from"./components/SupportChat";
import PageMeta from"./components/PageMeta";
import AppLoading from"./components/AppLoading";
import {getGuestStart, resolveGuestStart, startGuestTrial} from"./lib/guestTrial";
import AppErrorBoundary from"./components/AppErrorBoundary";

const queryClient = new QueryClient();

const ProtectedRoute = ({children, autoTrial = false}: {children: React.ReactNode; autoTrial?: boolean}) => {
 const {user, loading} = useAuth();
 const [resolved, setResolved] = useState(false);

 useEffect(() => {
  if (loading) return;
  if (user || !autoTrial) { setResolved(true); return; }
  let alive = true;
  // Confere as camadas locais e o registro do aparelho antes de liberar um teste novo.
  resolveGuestStart().then((s) => {
   if (!alive) return;
   if (s === null) startGuestTrial();
   setResolved(true);
  });
  return () => { alive = false; };
 }, [loading, user, autoTrial]);

 if (loading) return <AppLoading />;
 if (!user && autoTrial && !resolved) return <AppLoading />;
 if (!user && getGuestStart() === null) return <Navigate to="/login"replace />;
 return <>{children}</>;
};

// O chat de especialistas existe só dentro do aplicativo, nunca no painel administrativo.
const SupportChatGate = () => {
 const { pathname } = useLocation();
 const { user } = useAuth();
 if (!user || pathname.startsWith('/admin')) return null;
 return <SupportChat />;
};

const AppContent = () => {
 useCacheCleanup();
 useEffect(() => { if (!location.pathname.startsWith('/admin')) trackStep('arrived'); }, []);

 return (
 <>
 <Toaster />
 <InAppBrowser />
 <Sonner />
 <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
 <Routes>
 <Route path="/instalar" element={<><PageMeta path="/instalar" title="Instalar no celular | Mamãe Zen" description="Adicione o Mamãe Zen à tela inicial e baixe seu guia visual de boas-vindas." /><Install /></>} />
 <Route path="/login" element={<><PageMeta path="/login" title="Entrar ou criar conta | Mamãe Zen Premium" description="Acesse o Mamãe Zen Premium com e-mail, Google ou chave de licença e libere guias, trackers e sons calmantes para o seu bebê." /><Login /></>} />
 <Route path="/reset-password" element={<><PageMeta path="/reset-password" title="Redefinir senha | Mamãe Zen Premium" description="Crie uma nova senha para a sua conta Mamãe Zen Premium com segurança e volte a acompanhar a rotina do seu bebê." noindex /><ResetPassword /></>} />
 <Route path="/privacy" element={<><PageMeta path="/privacy" title="Política de Privacidade | Mamãe Zen Premium" description="Saiba como o Mamãe Zen trata seus dados: armazenamento local, uso da localização em emergências, cookies e segurança." /><Privacy /></>} />
 <Route path="/privacidade" element={<><PageMeta path="/privacy" title="Política de Privacidade | Mamãe Zen Premium" description="Saiba como o Mamãe Zen trata seus dados: armazenamento local, uso da localização em emergências, cookies e segurança." /><Privacy /></>} />
 <Route path="/admin" element={<><PageMeta path="/admin" title="Painel administrativo | Mamãe Zen Premium" description="Área restrita de gestão do Mamãe Zen: clientes, chaves de licença, mídias e suporte." noindex /><ProtectedRoute><Suspense fallback={<AppLoading />}><Admin /></Suspense></ProtectedRoute></>} />
 <Route path="/" element={<><PageMeta path="/" title="Mamãe Zen Premium - Sistema para mães de primeira viagem" description="Guias práticos, trackers de sono e amamentação, mapa de emergência, sons calmantes e e-books para mães de primeira viagem." /><ProtectedRoute autoTrial><Index /></ProtectedRoute></>} />
 <Route path="*" element={<><PageMeta path="/404" title="Página não encontrada | Mamãe Zen Premium" description="A página que você procura não existe no Mamãe Zen. Volte para o início e continue acompanhando a rotina do seu bebê." noindex /><NotFound /></>} />
 </Routes>
 <SupportChatGate />
 </BrowserRouter>
 </>
);
};

const App = () => (
 <AppErrorBoundary>
 <QueryClientProvider client={queryClient}>
 <ThemeProvider>
 <CountryProvider>
 <AuthProvider>
 <TooltipProvider>
 <AppContent />
 </TooltipProvider>
 </AuthProvider>
 </CountryProvider>
 </ThemeProvider>
 </QueryClientProvider>
 </AppErrorBoundary>
);

export default App;
