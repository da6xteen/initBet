import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Providers from './providers'
import './globals.css'
// Try to import styles if they exist, otherwise ignore
import '@initia/interwovenkit-react/styles.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'InitBet',
  description: 'Dota 2 Prediction Market on Initia',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ backgroundColor: '#080c14', color: 'white' }}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
