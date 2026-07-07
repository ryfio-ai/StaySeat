import type { Metadata } from 'next'
import { Archivo_Black, Inter, IBM_Plex_Mono } from 'next/font/google'
import '@/app/globals.css'
import { Providers } from '@/app/providers'

const archivoBlack = Archivo_Black({ 
  weight: '400', 
  subsets: ['latin'],
  variable: '--font-display' 
})

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-sans' 
})

const ibmPlexMono = IBM_Plex_Mono({ 
  weight: ['400', '500', '700'], 
  subsets: ['latin'],
  variable: '--font-mono' 
})

export const metadata: Metadata = {
  title: 'StaySeat - Find Your Perfect PG, Hostel & Rental',
  description:
    'Discover the best PGs, hostels, and rentals in Coimbatore with visual room & bed availability. Book your seat like a movie ticket.',
  keywords: 'PG, hostel, rental, accommodation, Coimbatore, StaySeat',
  openGraph: {
    title: 'StaySeat',
    description: 'Find Your Perfect PG, Hostel & Rental',
    url: 'https://stayseat.com',
    siteName: 'StaySeat',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StaySeat',
    description: 'Find Your Perfect PG, Hostel & Rental',
  },
  manifest: '/manifest.json',
}

export const viewport = {
  themeColor: '#0F172A',
}

import { AuroraBackground } from '@/components/ui/aurora-background'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${archivoBlack.variable} ${inter.variable} ${ibmPlexMono.variable}`}>
      <body className="font-sans antialiased bg-paper text-ink-navy">
        <Providers>
          <AuroraBackground className="!min-h-screen w-full !h-auto !items-stretch !justify-start !bg-transparent dark:!bg-transparent">
            {children}
          </AuroraBackground>
        </Providers>
      </body>
    </html>
  )
}
