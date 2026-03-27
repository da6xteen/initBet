'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useInterwovenKit } from '@initia/interwovenkit-react'
import { useStore } from '@/lib/store'
import { useEffect } from 'react'

export default function AppNav() {
  const pathname = usePathname()
  const kit = useInterwovenKit() as any
  const { address } = kit
  const openConnect = kit.openConnect || kit.connect || kit.view || (() => {})
  const disconnectWallet = kit.disconnect || kit.disconnectWallet || (() => {})

  const { initUsername, setAddress, logout } = useStore()

  useEffect(() => {
    if (address) {
      setAddress(address)
    } else {
      logout()
    }
  }, [address, setAddress, logout])

  const navLinks = [
    { name: 'Matches', href: '/' },
    { name: 'My Bets', href: '/my-bets' },
    { name: 'Leaderboard', href: '/leaderboard' },
  ]

  const truncateAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`

  return (
    <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', borderBottom: '1px solid #333', backgroundColor: '#080c14' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <Link href="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none', color: 'white' }}>
          ⚡ InitBet
        </Link>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                textDecoration: 'none',
                color: pathname === link.href ? 'white' : '#888',
                fontWeight: pathname === link.href ? 'bold' : 'normal'
              }}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      <div>
        {address ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#ccc' }}>
              {initUsername || truncateAddress(address)}
            </span>
            <button
              onClick={() => disconnectWallet()}
              style={{ backgroundColor: 'transparent', border: '1px solid #444', color: 'white', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={() => openConnect()}
            style={{ backgroundColor: 'white', color: 'black', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Connect Wallet
          </button>
        )}
      </div>
    </nav>
  )
}
