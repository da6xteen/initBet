'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import AppNav from '../components/AppNav'
import { getLeaderboard, getLeaderboardStats } from '@/lib/api'
import { useStore } from '@/lib/store'

interface LeaderboardEntry {
  rank: number
  address: string
  initUsername: string | null
  totalBets: number
  totalWon: number
  totalLost: number
  profitInit: number
}

interface Stats {
  totalBets: number
  totalWagered: number
}

export default function LeaderboardPage() {
  const { address } = useStore()
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [lbData, statsData] = await Promise.all([
        getLeaderboard({ limit: 50 }),
        getLeaderboardStats()
      ])
      setLeaderboard(lbData)
      setStats(statsData)
    } catch (err) {
      console.error('Failed to fetch leaderboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const truncateAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`

  const getRankMedal = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return rank
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#080c14', color: 'white' }}>
      <AppNav />

      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>Leaderboard</h1>
            <p style={{ color: '#888', margin: 0 }}>Top 50 prediction winners</p>
          </div>
          <button
            onClick={fetchData}
            style={{
              backgroundColor: '#1a1a1a',
              border: '1px solid #333',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: 'bold'
            }}
          >
            Refresh
          </button>
        </div>

        {stats && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1.5rem',
            marginBottom: '2.5rem',
            backgroundColor: 'rgba(82, 196, 26, 0.05)',
            border: '1px solid rgba(82, 196, 26, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem'
          }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>Total Bets Placed</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{stats.totalBets.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>Total INIT Wagered</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#52c41a' }}>{stats.totalWagered.toLocaleString()} INIT</div>
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>Loading leaderboard...</div>
        ) : (
          <div style={{ backgroundColor: '#111', borderRadius: '12px', border: '1px solid #222', overflow: 'hidden' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '0.6fr 2fr 1fr 1fr 1.5fr',
              gap: '1rem',
              padding: '1rem',
              backgroundColor: '#1a1a1a',
              fontSize: '0.8rem',
              color: '#666',
              fontWeight: 'bold',
              textTransform: 'uppercase'
            }}>
              <div>Rank</div>
              <div>Player</div>
              <div style={{ textAlign: 'center' }}>Bets</div>
              <div style={{ textAlign: 'center' }}>Won</div>
              <div style={{ textAlign: 'right' }}>Profit</div>
            </div>

            {leaderboard.map((entry) => {
              const isCurrentUser = entry.address === address
              return (
                <div
                  key={entry.address}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '0.6fr 2fr 1fr 1fr 1.5fr',
                    gap: '1rem',
                    padding: '1rem',
                    borderBottom: '1px solid #222',
                    alignItems: 'center',
                    backgroundColor: isCurrentUser ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                    boxShadow: isCurrentUser ? 'inset 4px 0 0 #52c41a' : 'none'
                  }}
                >
                  <div style={{ fontSize: '1.1rem' }}>{getRankMedal(entry.rank)}</div>
                  <div style={{ fontWeight: 'bold', color: isCurrentUser ? '#52c41a' : 'white' }}>
                    {entry.initUsername || truncateAddress(entry.address)}
                    {isCurrentUser && <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', backgroundColor: '#52c41a', color: 'black', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>YOU</span>}
                  </div>
                  <div style={{ textAlign: 'center', color: '#aaa' }}>{entry.totalBets}</div>
                  <div style={{ textAlign: 'center', color: '#52c41a' }}>{entry.totalWon}</div>
                  <div style={{ textAlign: 'right', fontWeight: 'bold', color: entry.profitInit >= 0 ? '#52c41a' : '#ff4d4f' }}>
                    {entry.profitInit >= 0 ? '+' : ''}{entry.profitInit.toFixed(2)} INIT
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
