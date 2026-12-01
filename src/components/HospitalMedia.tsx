import { useState } from 'react';
import { Camera, ExternalLink, Loader2, Hospital, Satellite } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useCountry } from '@/contexts/CountryContext';
import { hospitalMapsUrl, hospitalSatelliteUrl, wikipediaReference } from '@/lib/hospitalMedia';

type Place = { name: string; address: string; lat?: number; lng?: number; wikipedia?: string };

export default function HospitalMedia({ place }: { place: Place }) {
  const { isUSA } = useCountry();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [photo, setPhoto] = useState<{ url: string; source: string } | null>(null);
  const show = async () => {
    setOpen(true);
    if (attempted) return;
    setAttempted(true);
    const reference = wikipediaReference(place.wikipedia);
    if (!reference) return;
    setLoading(true);
    try {
      const url = new URL(`https://${reference.language}.wikipedia.org/w/api.php`);
      url.search = new URLSearchParams({ action: 'query', format: 'json', origin: '*', prop: 'pageimages', pithumbsize: '640', titles: reference.title }).toString();
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) return;
      const data = await response.json();
      const pages = Object.values(data.query?.pages ?? {}) as { thumbnail?: { source?: string } }[];
      const image = pages[0]?.thumbnail?.source;
      if (image && new URL(image).hostname === 'upload.wikimedia.org') {
        setPhoto({ url: image, source: `https://${reference.language}.wikipedia.org/wiki/${encodeURIComponent(reference.title)}` });
      }
    } catch { /* Media must never prevent emergency search or directions. */ }
    finally { setLoading(false); }
  };
  return <>
    <Button variant="ghost" size="sm" className="w-full justify-start px-0 text-xs text-primary" onClick={show}><Camera className="w-4 h-4"/>{isUSA ? 'Photos & hospital information' : 'Fotos e informações do hospital'}</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-lg border-primary/25">
        <DialogHeader className="text-left pr-5"><DialogTitle className="leading-6 tracking-normal">{place.name}</DialogTitle><DialogDescription className="leading-5">{place.address}</DialogDescription></DialogHeader>
        <div className="aspect-[16/10] rounded-lg bg-muted overflow-hidden flex items-center justify-center">
          {loading ? <Loader2 aria-label={isUSA ? 'Loading photo' : 'Carregando foto'} className="w-6 h-6 animate-spin text-primary"/> : photo ? <img src={photo.url} alt={place.name} className="w-full h-full object-contain" onError={() => setPhoto(null)}/> : <div className="text-center p-6"><Hospital className="w-10 h-10 text-primary mx-auto mb-3"/><p className="text-sm text-muted-foreground">{isUSA ? 'No verified photo available here.' : 'Sem foto verificada disponível aqui.'}</p></div>}
        </div>
        {photo && <a href={photo.source} target="_blank" rel="noopener noreferrer" className="text-xs underline text-muted-foreground">{isUSA ? 'Photo source and license · Wikipedia / Wikimedia' : 'Fonte e licença da foto · Wikipédia / Wikimedia'}</a>}
        <Button asChild className="min-h-11 h-auto whitespace-normal"><a href={hospitalMapsUrl(place.name, place.address)} target="_blank" rel="noopener noreferrer"><Camera className="w-4 h-4 shrink-0"/>{isUSA ? 'View photos and details on Google Maps' : 'Ver fotos e detalhes no Google Maps'}<ExternalLink className="w-4 h-4 shrink-0"/></a></Button>
        {place.lat !== undefined && place.lng !== undefined && <Button asChild variant="outline" className="min-h-11"><a href={hospitalSatelliteUrl(place.lat, place.lng)} target="_blank" rel="noopener noreferrer"><Satellite className="w-4 h-4"/>{isUSA ? 'View satellite area' : 'Ver região por satélite'}<ExternalLink className="w-4 h-4"/></a></Button>}
        <p className="text-xs text-muted-foreground leading-5">{isUSA ? 'Photos and satellite images are not live. Coverage varies. Confirm opening hours and services with the facility.' : 'Fotos e imagens de satélite não são ao vivo. A disponibilidade varia. Confirme horários e serviços diretamente com a unidade.'}</p>
      </DialogContent>
    </Dialog>
  </>;
}