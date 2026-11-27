import StoreClient from '@/components/website/StoreClient';
import type { Metadata } from 'next';


export const metadata: Metadata = {
  title: 'Reading Room & Armory',
  description:
    'Curated military history books, naval and aviation chronicles, documentaries and collectibles recommended by Battle Theory.',
  openGraph: {
    title: 'Reading Room & Armory | Battle Theory',
    description:
      'Primary-source military history books, gear and collectibles used in Battle Theory research.',
    type: 'website',
  },
};

export default function StorePage() {
  return <StoreClient />
}
