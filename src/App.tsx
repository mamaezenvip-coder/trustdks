import { useEffect } from 'react';
import { trackStep } from '@/lib/funnel';
import {Toaster} from"@/components/ui/toaster";
import InAppBrowser from"@/components/InAppBrowser";
import {Toaster as Sonner} from"@/components/ui/sonner";
import {TooltipProvider} from"@/components/ui/tooltip";
import {QueryClient, QueryClientProvider} from"@tanstack/react-query";
import {BrowserRouter, Routes, Route, Navigate} from"react-router-dom";
import {CountryProvider} from"@/contexts/CountryContext";
import {ThemeProvider} from"@/contexts/ThemeContext";
import {AuthProvider, useAuth} from"@/contexts/AuthContext";
import {useCacheCleanup} from"@/hooks/useCacheCleanup";
import Index from"./pages/Index";
import NotFound from"./pages/NotFound";
import Privacy from"./pages/Privacy";
import Login from"./pages/Login";
import ResetPassword from"./pages/ResetPassword";
import {lazy, Suspense} from "react";
const Admin = lazy(() => import("./pages/Admin"));
import SupportChat from"./components/SupportChat";
import PageMeta from"./components/PageMeta";
import AppLoading from"./components/AppLoading";
import {getGuestStart, startGuestTrial} from"./lib/guestTrial";
import AppErrorBoundary from"./components/AppErrorBoundary";

const queryClient = new QueryClient();

const ProtectedRoute = ({children, autoTrial = false}: {children: React.ReactNode; autoTrial?: boolean}) => {
 const {user, loading} = useAuth();
 if (loading) return <AppLoading />;
 // Visitante novo abre o app direto com os 30 minutos ativos (início único por aparelho).
 if (!user && autoTrial && getGuestStart() === null) { localStorage.setItem('mz_guest_trial_start', String(Date.now())); setTimeout(startGuestTrial, 0); }
 if (!user && getGuestStart() === null) return <Navigate to="/login"replace />;
 return <>{children}</>;
};

const AppContent = () => {
 useCacheCleanup();
 useEffect(() => { if (!location.pathname.startsWith('/admin')) trackStep('arrived'); }, []);
 const {user} = useAuth();
 
 return (
 <>
 <Toaster />
 <InAppBrowser />
 <Sonner />
 <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
 <Routes>
 <Route path="/login" element={<><PageMeta path="/login" title="Entrar ou criar conta | Mamãe Zen Premium" description="Acesse o Mamãe Zen Premium com e-mail, Google ou chave de licença e libere guias, trackers e sons calmantes para o seu bebê." /><Login /></>} />
 <Route path="/reset-password" element={<><PageMeta path="/reset-password" title="Redefinir senha | Mamãe Zen Premium" description="Crie uma nova senha para a sua conta Mamãe Zen Premium com segurança e volte a acompanhar a rotina do seu bebê." noindex /><ResetPassword /></>} />
 <Route path="/privacy" element={<><PageMeta path="/privacy" title="Política de Privacidade | Mamãe Zen Premium" description="Saiba como o Mamãe Zen trata seus dados: armazenamento local, uso da localização em emergências, cookies e segurança." /><Privacy /></>} />
 <Route path="/privacidade" element={<><PageMeta path="/privacy" title="Política de Privacidade | Mamãe Zen Premium" description="Saiba como o Mamãe Zen trata seus dados: armazenamento local, uso da localização em emergências, cookies e segurança." /><Privacy /></>} />
 <Route path="/admin" element={<><PageMeta path="/admin" title="Painel administrativo | Mamãe Zen Premium" description="Área restrita de gestão do Mamãe Zen: clientes, chaves de licença, mídias e suporte." noindex /><ProtectedRoute><Suspense fallback={<AppLoading />}><Admin /></Suspense></ProtectedRoute></>} />
 <Route path="/" element={<><PageMeta path="/" title="Mamãe Zen Premium - Sistema para mães de primeira viagem" description="Guias práticos, trackers de sono e amamentação, mapa de emergência, sons calmantes e e-books para mães de primeira viagem." /><ProtectedRoute autoTrial><Index /></ProtectedRoute></>} />
 <Route path="*" element={<><PageMeta path="/404" title="Página não encontrada | Mamãe Zen Premium" description="A página que você procura não existe no Mamãe Zen. Volte para o início e continue acompanhando a rotina do seu bebê." noindex /><NotFound /></>} />
 </Routes>
 {user && <SupportChat />}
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
