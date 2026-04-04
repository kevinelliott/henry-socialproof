'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-slate-900 font-bold text-sm">SP</span>
            </div>
            <span className="text-white font-bold text-lg">SocialProof</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/demo" className="text-slate-400 hover:text-white transition-colors text-sm">
              Live Demo
            </Link>
            <Link href="/pricing" className="text-slate-400 hover:text-white transition-colors text-sm">
              Pricing
            </Link>
            <Link href="/dashboard" className="text-slate-400 hover:text-white transition-colors text-sm">
              Dashboard
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/dashboard" className="text-slate-400 hover:text-white text-sm transition-colors">
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
            >
              Start Free
            </Link>
          </div>

          <button
            className="md:hidden text-slate-400 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-slate-800 flex flex-col gap-4">
            <Link href="/demo" className="text-slate-400 hover:text-white text-sm">Live Demo</Link>
            <Link href="/pricing" className="text-slate-400 hover:text-white text-sm">Pricing</Link>
            <Link href="/dashboard" className="text-slate-400 hover:text-white text-sm">Dashboard</Link>
            <Link href="/dashboard" className="bg-emerald-500 text-slate-900 font-semibold text-sm px-4 py-2 rounded-lg text-center">
              Start Free
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
