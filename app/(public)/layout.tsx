import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { GlobalExtras } from '@/components/GlobalExtras';
import { Header } from '@/components/Header';
import { MotionProvider } from '@/components/MotionProvider';
import { AudienceProvider } from '@/context/AudienceProvider';
import { AUDIENCE_STORAGE_KEY, audienceModes } from '@/data/audience';
import { SHOW_ENTRY_GATE } from '@/data/site';

const audienceBootstrap = '(()=>{const root=document.documentElement;let mode;try{mode=localStorage.getItem(' +
  JSON.stringify(AUDIENCE_STORAGE_KEY) + ')}catch{}if(' + JSON.stringify(audienceModes) +
  '.includes(mode)){root.dataset.audience=mode}if(' + SHOW_ENTRY_GATE +
  '&&location.pathname==="/"){root.dataset.entryGate="open"}})()';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <>
    <script dangerouslySetInnerHTML={{ __html: audienceBootstrap }} />
    <MotionProvider>
      <AudienceProvider>
        <Header />
        {children}
        <Footer />
        <GlobalExtras />
      </AudienceProvider>
    </MotionProvider>
  </>;
}
