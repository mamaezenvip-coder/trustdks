import {useState, useEffect} from'react';
import {Link} from'react-router-dom';
import {useCountry} from'@/contexts/CountryContext';
import {useAuth} from'@/contexts/AuthContext';
import {useAdmin} from'@/hooks/useAdmin';
import {supabase} from'@/integrations/supabase/client';
import ThemeSelector from'@/components/ThemeSelector';
import WelcomeGreeting from'@/components/WelcomeGreeting';
import LicenseActivation from'@/components/LicenseActivation';
import {Button} from'@/components/ui/button';
import {Card} from'@/components/ui/card';
import MusicPlayer from'@/components/MusicPlayer';
import {lazy, Suspense} from'react';
import NotificationCenter from'@/components/NotificationCenter';
import AntiInspect from'@/components/AntiInspect';
const RoutineCalendar = lazy(() => import('@/components/RoutineCalendar'));
const GuideLibrary = lazy(() => import('@/components/GuideLibrary'));
const PracticalGuides = lazy(() => import('@/components/PracticalGuides'));
const SleepTracker = lazy(() => import('@/components/SleepTracker'));
const FeedingTracker = lazy(() => import('@/components/FeedingTracker'));
const MedicineGuide = lazy(() => import('@/components/MedicineGuide'));
const AutismGuide = lazy(() => import('@/components/AutismGuide'));
const EmergencyMap = lazy(() => import('@/components/EmergencyMap'));
const PharmacyMap = lazy(() => import('@/components/PharmacyMap'));
const PregnancyTracker = lazy(() => import('@/components/PregnancyTracker').then(m => ({default: m.PregnancyTracker})));
const ProductShowcase = lazy(() => import('@/components/ProductShowcase'));
import TrialBanner from'@/components/TrialBanner';
import GuestGate from'@/components/GuestGate';
import GuestWelcome from'@/components/GuestWelcome';
import FirstCareGuide from'@/components/FirstCareGuide';
import FeatureRing, {type RingItem} from'@/components/FeatureRing';
import {Tabs, TabsContent} from'@/components/ui/tabs';

import {Baby, Music, Calendar, BookOpen, Moon, Milk, Pill, Brain, MapPin, Instagram, ShoppingBag, Cross, Bell, Heart, Lock, Key, LogOut, Shield, MoreVertical, UserPlus, LogIn} from'lucide-react';
import mamaeZenLogo from'@/assets/mamae-zen-logo.png';
import mamaeZenBrand from'@/assets/mamae-zen-banner.png.asset.json';
import {toast} from'sonner';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from'@/components/ui/dialog';
import {Input} from'@/components/ui/input';
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger} from'@/components/ui/dropdown-menu';

const LOCKED_TABS = ['sounds','emergency','pregnancy'];

const Index = () => {
 const {isUSA} = useCountry();
 const {user, license, signOut} = useAuth();
 const {isAdmin} = useAdmin();
 const [selectedMood, setSelectedMood] = useState<string | null>(null);
 const [userName, setUserName] = useState<string>('');
 const [tempName, setTempName] = useState<string>('');
 const [showNameDialog, setShowNameDialog] = useState<boolean>(false);
 const [showLicenseDialog, setShowLicenseDialog] = useState(false);
 const [activeTab, setActiveTab] = useState('guides');
 const [guestWelcomeOpen, setGuestWelcomeOpen] = useState(!user);


 useEffect(() => {
 const savedName = localStorage.getItem('userName');
 if (savedName) {
 setUserName(savedName);
} else {
 setShowNameDialog(true);
}
 // Update last_seen_at
 if (user) {
 supabase.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', user.id).then(() => {});
}
}, [user]);

 const handleNameSubmit = () => {
 if (tempName.trim()) {
 const sanitizedName = tempName.trim().slice(0, 50).replace(/[<>]/g,'');
 if (sanitizedName.length < 2) {
 toast.error(isUSA?'Name must have at least 2 characters':'O nome deve ter pelo menos 2 caracteres');
 return;
}
 setUserName(sanitizedName);
 localStorage.setItem('userName', sanitizedName);
 setShowNameDialog(false);
 toast.success(isUSA?`Welcome, ${sanitizedName}!`:`Bem-vinda, ${sanitizedName}!`);
}
};

 const handleMoodSelect = (mood: string) => {
 setSelectedMood(mood);
 const moodMessagesBR: Record<string, string> = {
 good:'Que ótimo! Continue assim, você está incrível!',
 calm:'Maravilhoso estar tranquila. Aproveite esse momento de paz.',
 tired:'Eu entendo, minha linda. Lembre-se de descansar sempre que possível.',
 anxious:'Respire fundo. Você está fazendo um trabalho incrível.',
 happy:'Que alegria! Sua felicidade ilumina tudo ao redor!',
};
 const moodMessagesUSA: Record<string, string> = {
 good:"That's great! Keep it up, you're amazing!",
 calm:'Wonderful to feel calm. Enjoy this moment of peace.',
 tired:'I understand, dear. Remember to rest whenever possible.',
 anxious:"Take a deep breath. You're doing an incredible job.",
 happy:'How joyful! Your happiness brightens everything around!',
};
 const messages = isUSA? moodMessagesUSA: moodMessagesBR;
 toast.success(messages[mood] || (isUSA?'Thanks for sharing!':'Obrigada por compartilhar!'));
};

 const ringDefs: Array<[string, React.ReactNode, string, string]> = [
 ['guides', <Baby className="w-5 h-5"/>,'Guias','Guides'],
 ['sounds', <Music className="w-5 h-5"/>,'Músicas','Music'],
 ['medicine', <Pill className="w-5 h-5"/>,'Remédios','Medicine'],
 ['emergency', <MapPin className="w-5 h-5"/>,'Emergência','Emergency'],
 ['notifications', <Bell className="w-5 h-5"/>,'Lembretes','Reminders'],
 ['pharmacy', <Cross className="w-5 h-5"/>,'Farmácia','Pharmacy'],
 ['pregnancy', <Heart className="w-5 h-5"/>,'Gravidez','Pregnancy'],
 ['shop', <ShoppingBag className="w-5 h-5"/>,'Lojinha','Shop'],
 ['sleep', <Moon className="w-5 h-5"/>,'Sono','Sleep'],
 ['feeding', <Milk className="w-5 h-5"/>,'Mamar','Feeding'],
 ['autism', <Brain className="w-5 h-5"/>,'Autismo','Autism'],
 ['routine', <Calendar className="w-5 h-5"/>,'Rotina','Routine'],
 ['ebook', <BookOpen className="w-5 h-5"/>,'E-book','E-book'],
 ];

 const ringItems: RingItem[] = ringDefs.map(([value, icon, pt, en]) => ({
 value,
 icon,
 label: isUSA? en: pt,
 locked: LOCKED_TABS.includes(value) &&!license.isActive,
 }));


 const lockDescriptions: Record<string, {pt: string; en: string}> = {
 sounds: {
 pt:'Libere a opção de pesquisar qualquer música ou vídeo do YouTube sem anúncios, em qualidade 4K. Músicas relaxantes, canções de ninar e muito mais para o seu bebê!',
 en:'Unlock the ability to search any music or YouTube video ad-free in 4K quality. Relaxing songs, lullabies and more for your baby!'},
 emergency: {
 pt:'Libere o mapa de emergências com localização em tempo real de hospitais, UPAs e prontos-socorros mais próximos. Atendimento rápido quando você mais precisa!',
 en:'Unlock the emergency map with real-time locations of nearby hospitals and urgent care centers. Quick help when you need it most!'},
 pregnancy: {
 pt:'Libere o acompanhamento completo da gravidez semana a semana, com dicas personalizadas, desenvolvimento do bebê e lembretes de consultas!',
 en:'Unlock full week-by-week pregnancy tracking with personalized tips, baby development info and appointment reminders!'},
};

 const LockedOverlay = ({tabKey}: {tabKey: string}) => {
 const desc = lockDescriptions[tabKey];
 return (
 <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center gap-4 p-6 text-center">
 <Lock className="w-12 h-12 text-primary animate-pulse"/>
 <div className="max-w-sm space-y-2">
 <h3 className="text-base font-bold text-foreground">
 {isUSA?'Premium Feature':'Recurso Premium'}
 </h3>
 <p className="text-sm text-muted-foreground leading-relaxed">
 {desc? (isUSA? desc.en: desc.pt): (isUSA?'This feature requires a Premium license':'Este recurso requer uma licença Premium')}
 </p>
 </div>
 <Button
 onClick={() => setShowLicenseDialog(true)}
 className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground font-semibold"size="sm">
 <Key className="w-4 h-4 mr-2"/>
 {isUSA?'Activate Key':'Ativar Chave'}
 </Button>
 </div>
);
};

 const wrapWithLock = (tabValue: string, content: React.ReactNode) => {
 const isLocked = LOCKED_TABS.includes(tabValue) &&!license.isActive;
 return (
 <div className="relative">
 {isLocked && <LockedOverlay tabKey={tabValue} />}
 <div className={isLocked?'pointer-events-none select-none':''}>
 {content}
 </div>
 </div>
);
};

 return (
 <>
 <AntiInspect />
 <LicenseActivation open={showLicenseDialog} onOpenChange={setShowLicenseDialog} />
 {user ? <TrialBanner /> : <GuestGate />}
 {!user && <GuestWelcome onSelect={setActiveTab} onOpenChange={setGuestWelcomeOpen} />}

 {/* Name Dialog */}
 <Dialog open={showNameDialog && !guestWelcomeOpen} onOpenChange={setShowNameDialog}>
 <DialogContent className="sm:max-w-md bg-card border-border">
 <DialogHeader>
 <DialogTitle className="text-2xl text-center text-foreground">
 {isUSA?'Welcome, Mom!':'Bem-vinda, Mamãe!'}
 </DialogTitle>
 <DialogDescription className="text-center text-base pt-2 text-muted-foreground">
 {isUSA?'Enter your name for a special experience':'Informe o seu nome para uma experiência especial'}
 </DialogDescription>
 </DialogHeader>
 <div className="flex flex-col gap-4 py-4">
 <Input
 placeholder={isUSA?'Enter your name...':'Digite seu nome...'}
 value={tempName}
 onChange={(e) => setTempName(e.target.value)}
 onKeyDown={(e) => e.key ==='Enter'&& handleNameSubmit()}
 className="text-center text-lg bg-muted border-border text-foreground"autoFocus
 maxLength={50}
 minLength={2}
 />
 <Button
 onClick={handleNameSubmit}
 disabled={!tempName.trim()}
 className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground"size="lg">
 {isUSA?'Start my journey':'Começar minha jornada'}
 </Button>
 </div>
 </DialogContent>
 </Dialog>

 <div className="min-h-screen bg-gradient-to-br from-[hsl(var(--bg-gradient-start))] via-[hsl(var(--bg-gradient-middle))] to-[hsl(var(--bg-gradient-end))] transition-colors duration-500">
 <div className="relative w-full max-w-md sm:max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto px-4 sm:px-6 py-4 space-y-6 overflow-x-hidden">
 {/* Menu superior (3 pontinhos) */}
 <div className="absolute right-3 top-3 z-30">
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button
 variant="ghost"
 size="icon"
 aria-label={isUSA?'Menu':'Menu'}
 className="h-9 w-9 rounded-full bg-background/70 backdrop-blur border border-primary/40 text-primary hover:bg-primary/15 shadow-[0_0_14px_-4px_hsl(var(--primary)/0.6)]">
 <MoreVertical className="w-4 h-4"/>
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end"className="w-48 bg-background/95 backdrop-blur border-primary/30">
 {isAdmin && (
 <>
 <DropdownMenuItem asChild className="cursor-pointer text-primary focus:text-primary">
 <Link to="/admin"><Shield className="w-4 h-4 mr-2"/> Admin</Link>
 </DropdownMenuItem>
 <DropdownMenuSeparator className="bg-primary/20"/>
 </>
 )}
 {user ? (
 <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive focus:text-destructive">
 <LogOut className="w-4 h-4 mr-2"/> {isUSA?'Sign out':'Sair'}
 </DropdownMenuItem>
 ) : (
 <>
 <DropdownMenuItem asChild className="cursor-pointer text-primary focus:text-primary">
 <Link to="/login"><UserPlus className="w-4 h-4 mr-2"/> {isUSA?'Create account':'Criar cadastro'}</Link>
 </DropdownMenuItem>
 <DropdownMenuItem asChild className="cursor-pointer">
 <Link to="/login"><LogIn className="w-4 h-4 mr-2"/> {isUSA?'Log in':'Fazer login'}</Link>
 </DropdownMenuItem>
 </>
 )}
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 {/* Header */}
 <div className="text-center space-y-2 animate-fade-in pt-2">
   <div className="flex items-center justify-center mb-1 -mx-4">
     <img
       src={mamaeZenBrand.url}
       alt="Mamãe Zen"
       loading="eager"
       className="w-full max-w-sm h-auto object-contain drop-shadow-[0_0_25px_hsl(330_100%_60%/0.5)]"
     />
   </div>
  <p className="px-4 text-base sm:text-lg font-extrabold tracking-tight leading-snug">
 <span className="text-foreground">{isUSA?'System for ':'Sistema para '}</span>
 <span className="text-primary drop-shadow-[0_0_12px_hsl(var(--primary)/0.55)]">{isUSA?'first-time moms':'mães de primeira viagem'}</span>
 </p>

 <a
 href="https://www.instagram.com/app_mamae_zen?igsh=bGlydG9udHp3aXhs"target="_blank"rel="noopener noreferrer"className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
 <Instagram className="w-5 h-5"/>
 <span>@app_mamae_zen</span>
 </a>
  <div className="flex items-center justify-center gap-2 text-xs">
   {license.isActive? (
    <span className="px-3 py-1 rounded-full bg-primary/15 text-primary font-semibold text-[11px] tracking-wide border border-primary/40 shadow-[0_0_14px_-4px_hsl(var(--primary)/0.6)]">● PREMIUM</span>
): (
 <Button
 variant="ghost"size="sm"onClick={() => setShowLicenseDialog(true)}
 className="px-3 py-1 h-auto rounded-full bg-primary/10 text-primary font-semibold text-[11px] border border-primary/50 hover:bg-primary/20 shadow-[0_0_14px_-4px_hsl(var(--primary)/0.6)]">
 <Key className="w-3 h-3 mr-1"/>
 {isUSA?'Activate Key':'Ativar Chave'}
 </Button>
)}
 </div>

 </div>

 {/* Theme Selector */}
 <div className="animate-fade-in">
 <ThemeSelector />
 </div>

 {/* Welcome */}
 {userName && (
 <div className="animate-scale-in">
 <WelcomeGreeting userName={userName} onMoodSelect={handleMoodSelect} />
 </div>
)}

  {/* Anel giratório de funções */}
 <Tabs value={activeTab} onValueChange={setActiveTab} className="animate-fade-in">
 <div className="p-3 rounded-2xl surface-card shadow-[0_0_28px_-12px_hsl(var(--primary)/0.6)]">
 <FeatureRing items={ringItems} value={activeTab} onChange={setActiveTab} />
 </div>

 <div className="mt-4">
 <Suspense fallback={<div className="flex items-center justify-center py-16"><div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" /></div>}>
 <TabsContent value="guides"className="mt-0 animate-fade-in"><FirstCareGuide /><PracticalGuides /></TabsContent>
  <TabsContent value="sounds" className="mt-0 animate-fade-in">{wrapWithLock('sounds', <MusicPlayer />)}</TabsContent>
 <TabsContent value="medicine"className="mt-0 animate-fade-in"><MedicineGuide /></TabsContent>
 <TabsContent value="emergency"className="mt-0 animate-fade-in">{wrapWithLock('emergency', <EmergencyMap />)}</TabsContent>
 <TabsContent value="notifications"className="mt-0 animate-fade-in"><NotificationCenter /></TabsContent>
 <TabsContent value="pharmacy"className="mt-0 animate-fade-in"><PharmacyMap /></TabsContent>
 <TabsContent value="pregnancy"className="mt-0 animate-fade-in">{wrapWithLock('pregnancy', <PregnancyTracker />)}</TabsContent>
 <TabsContent value="shop"className="mt-0 animate-fade-in">
 <ProductShowcase />
 </TabsContent>
 <TabsContent value="sleep"className="mt-0 animate-fade-in"><SleepTracker /></TabsContent>
 <TabsContent value="feeding"className="mt-0 animate-fade-in"><FeedingTracker /></TabsContent>
 <TabsContent value="autism"className="mt-0 animate-fade-in"><AutismGuide /></TabsContent>
 <TabsContent value="routine"className="mt-0 animate-fade-in"><RoutineCalendar /></TabsContent>
 <TabsContent value="ebook"className="mt-0 animate-fade-in"><GuideLibrary /></TabsContent>
 </Suspense>
 </div>
 </Tabs>


 {/* Footer */}
 <div className="text-center space-y-2 pt-6 pb-4 border-t border-border">
 <p className="text-xs text-muted-foreground">{isUSA?'Made with love for moms':'Feito com amor para mamães'}</p>
 <p className="text-xs font-semibold text-foreground/80">© {new Date().getFullYear()} Mamãe Zen Premium</p>
 <p className="text-[10px] text-muted-foreground/70">
 {isUSA?'All rights reserved to':'Todos os direitos reservados a'}{''}
 <span className="text-primary font-semibold">Julia Letícia Baron</span>
 </p>
  <p className="text-[10px] text-muted-foreground/70">
  {isUSA?'Developed by':'Desenvolvido por'}{' '}
  <span className="text-primary font-semibold">Julia Letícia Baron</span>
  </p>
 <Link to="/privacy">
 <Button variant="link"size="sm"className="text-[10px] h-auto p-0 text-primary hover:text-primary/80">
 {isUSA?'Privacy Policy':'Política de Privacidade'}
 </Button>
 </Link>
 </div>
 </div>
 </div>
 </>
);
};

export default Index;
