'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AppNav from '../components/AppNav'
import UserStats from '../components/UserStats'
import { getUserBets } from '@/lib/api'
import { useStore } from '@/lib/store'

interface Bet {
  id: string
  matchId: string
  side: 'TEAM_A' | 'TEAM_B'
  amountInit: number
  potentialWin: number
  status: 'PENDING' | 'WON' | 'LOST' | 'REFUNDED'
  placedAt: string
  match: {
    teamA: string
    teamB: string
    status: string
  }
}

export default function MyBetsPage() {
  const { address, hasHydrated } = useStore()
  const router = useRouter()
  const [bets, setBets] = useState<Bet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (hasHydrated && !address) {
      router.push('/')
    }
  }, [address, hasHydrated, router])

  useEffect(() => {
    async function fetchData() {
      if (!address) return
      try {
        const betsData = await getUserBets(address)
        setBets(betsData)
      } catch (err) {
        console.error('Failed to fetch bets:', err)
      } finally {
        setLoading(false)
      }
    }
    if (address) {
      fetchData()
    }
  }, [address])

  if (!hasHydrated || !address) {
    return <div style={{ minHeight: '100vh', backgroundColor: '#080c14', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Redirecting...</div>
  }

  const activeBets = bets.filter(b => b.status === 'PENDING')
  const wonBets = bets.filter(b => b.status === 'WON')
  const lostBets = bets.filter(b => b.status === 'LOST')

  const renderBetRow = (bet: Bet) => (
    <div key={bet.id} style={{
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.5fr',
      gap: '1rem',
      padding: '1rem',
      borderBottom: '1px solid #222',
      alignItems: 'center',
      fontSize: '0.9rem'
    }}>
      <div style={{ fontWeight: 'bold' }}>{bet.match.teamA} vs {bet.match.teamB}</div>
      <div style={{ color: '#aaa' }}>{bet.side === 'TEAM_A' ? bet.match.teamA : bet.match.teamB} <span style={{ fontSize: '0.7rem' }}>({bet.side.replace('TEAM_', '')})</span></div>
      <div>{bet.amountInit.toFixed(2)} INIT</div>
      <div style={{ color: bet.status === 'WON' ? '#52c41a' : bet.status === 'LOST' ? '#ff4d4f' : '#faad14' }}>
        {bet.status === 'WON' ? bet.potentialWin.toFixed(2) : bet.status === 'LOST' ? '0.00' : bet.potentialWin.toFixed(2)} INIT
      </div>
      <div style={{
        backgroundColor: bet.status === 'WON' ? '#135200' : bet.status === 'LOST' ? '#820014' : '#874d00',
        color: bet.status === 'WON' ? '#52c41a' : bet.status === 'LOST' ? '#ff4d4f' : '#faad14',
        padding: '0.2rem 0.5rem',
        borderRadius: '4px',
        fontSize: '0.7rem',
        fontWeight: 'bold',
        textAlign: 'center',
        width: 'fit-content'
      }}>
        {bet.status}
      </div>
      <div style={{ fontSize: '0.75rem', color: '#666', textAlign: 'right' }}>
        {new Date(bet.placedAt).toLocaleString()}
      </div>
    </div>
  )

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#080c14', color: 'white' }}>
      <AppNav />
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <h1 style={{ marginBottom: '2rem' }}>My Bets</h1>

        <div style={{ marginBottom: '2.5rem' }}>
          <UserStats address={address} />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>Loading your bets...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {bets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5, border: '1px dashed #333', borderRadius: '12px' }}>
                No bets yet. Go pick a winner!
              </div>
            ) : (
              <>
                <BetSection title="Active Bets" bets={activeBets} renderRow={renderBetRow} />
                <BetSection title="Won Bets" bets={wonBets} renderRow={renderBetRow} />
                <BetSection title="Lost Bets" bets={lostBets} renderRow={renderBetRow} />
              </>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

function BetSection({ title, bets, renderRow }: { title: string, bets: Bet[], renderRow: (bet: Bet) => React.ReactNode }) {
  if (bets.length === 0) return null
  return (
    <div>
      <h3 style={{ marginBottom: '1rem', color: '#888', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{title} ({bets.length})</h3>
      <div style={{ backgroundColor: '#111', borderRadius: '12px', border: '1px solid #222', overflow: 'hidden' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.5fr',
          gap: '1rem',
          padding: '0.75rem 1rem',
          backgroundColor: '#1a1a1a',
          fontSize: '0.75rem',
          color: '#666',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>
          <div>Match</div>
          <div>Pick</div>
          <div>Amount</div>
          <div>P/A Win</div>
          <div>Status</div>
          <div style={{ textAlign: 'right' }}>Date</div>
        </div>
        {bets.map(renderRow)}
      </div>
    </div>
  )
}
