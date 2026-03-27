'use client'

import { useState, useEffect } from 'react'
import { getUserStats } from '@/lib/api'

interface UserStatsProps {
  address: string
}

interface Stats {
  totalBets: number
  totalWon: number
  totalLost: number
  profitInit: number
  winRate: number
  biggestWin: number
}

export default function UserStats({ address }: UserStatsProps) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      if (!address) return
      try {
        const data = await getUserStats(address)
        setStats(data)
      } catch (error) {
        console.error('Failed to fetch user stats:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [address])

  if (loading) return <div style={{ opacity: 0.5 }}>Loading stats...</div>
  if (!stats) return null

  const profitColor = stats.profitInit >= 0 ? '#52c41a' : '#ff4d4f'

  return (
    <div style={{
      backgroundColor: '#111',
      border: '1px solid #333',
      borderRadius: '12px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem'
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.25rem' }}>Win Rate</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{stats.winRate.toFixed(1)}%</div>
          <div style={{ height: '4px', backgroundColor: '#222', borderRadius: '2px', marginTop: '0.5rem', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${stats.winRate}%`, backgroundColor: '#52c41a' }} />
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.25rem' }}>Total Profit</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: profitColor }}>
            {stats.profitInit >= 0 ? '+' : ''}{stats.profitInit.toFixed(2)} INIT
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.25rem' }}>Biggest Win</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#fff' }}>
            {stats.biggestWin.toFixed(2)} INIT
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.9rem', borderTop: '1px solid #222', paddingTop: '1rem' }}>
        <div style={{ color: '#888' }}>Total Bets: <span style={{ color: '#fff', fontWeight: 'bold' }}>{stats.totalBets}</span></div>
        <div style={{ color: '#888' }}>Won: <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{stats.totalWon}</span></div>
        <div style={{ color: '#888' }}>Lost: <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>{stats.totalLost}</span></div>
      </div>
    </div>
  )
}
