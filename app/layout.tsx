import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SocialProof — Boost Conversions with Real-Time Social Proof',
  description: 'Add real-time purchase and signup notifications to your website. Proven to boost conversions by 15%. One line of code. Just $9/mo.',
  keywords: 'social proof, conversion optimization, purchase notifications, signup notifications, e-commerce',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-white antialiased`}>
        {children}
      </body>
    </html>
  )
}
