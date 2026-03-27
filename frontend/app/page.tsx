'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect, useCallback } from 'react'
import AppNav from './components/AppNav'
import AutoSigningSession from './components/AutoSigningSession'
import MatchCard, { Match } from './components/MatchCard'
import BetModal from './components/BetModal'
import { getMatches } from '../lib/api'

type Tab = 'LIVE' | 'UPCOMING' | 'RESOLVED'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('LIVE')
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBet, setSelectedBet] = useState<{ match: Match, side: 'TEAM_A' | 'TEAM_B' } | null>(null)

  const fetchMatches = useCallback(async () => {
    try {
      // Fetching based on the active tab status
      const data = await getMatches(activeTab)
      if (data && data.length > 0) {
        setMatches(data)
      } else {
        // Fallback to mock data if API returns empty
        setMatches(getMockMatches(activeTab))
      }
    } catch (err) {
      console.error('Failed to fetch matches:', err)
      setMatches(getMockMatches(activeTab))
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  const getMockMatches = (tab: Tab): Match[] => {
    const now = new Date()
    const base: Match[] = [
      {
        id: 'mock-1',
        teamA: 'Team Spirit',
        teamB: 'OG',
        teamAOdds: 1.85,
        teamBOdds: 2.15,
        status: 'LIVE',
        tournament: 'The International',
        totalPoolInit: 1500,
        teamAPool: 800,
        teamBPool: 700,
        startTime: now.toISOString()
      },
      {
        id: 'mock-2',
        teamA: 'Gaimin Gladiators',
        teamB: 'Team Liquid',
        teamAOdds: 2.0,
        teamBOdds: 2.0,
        status: 'UPCOMING',
        tournament: 'DreamLeague',
        totalPoolInit: 500,
        teamAPool: 250,
        teamBPool: 250,
        startTime: new Date(now.getTime() + 3600000).toISOString()
      },
      {
        id: 'mock-3',
        teamA: 'Azure Ray',
        teamB: 'BetBoom Team',
        teamAOdds: 1.5,
        teamBOdds: 3.2,
        status: 'RESOLVED',
        winner: 'TEAM_A',
        tournament: 'ESL One',
        totalPoolInit: 2000,
        teamAPool: 1200,
        teamBPool: 800,
        startTime: new Date(now.getTime() - 7200000).toISOString()
      }
    ]
    return base.filter(m => m.status === tab)
  }

  useEffect(() => {
    fetchMatches()
    const interval = setInterval(fetchMatches, 30000)
    return () => clearInterval(interval)
  }, [fetchMatches])

  const handleBetClick = (match: Match, side: 'TEAM_A' | 'TEAM_B') => {
    setSelectedBet({ match, side })
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#080c14' }}>
      <AppNav />

      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: '2rem' }}>
          <AutoSigningSession />
        </div>

        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: '800' }}>
            Dota 2 Prediction Market
          </h1>
          <p style={{ opacity: 0.6, fontSize: '1.1rem' }}>
            Real-time odds. Instant payouts. Powered by Initia.
          </p>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          marginBottom: '2rem',
          borderBottom: '1px solid #222',
          paddingBottom: '1rem'
        }}>
          {(['LIVE', 'UPCOMING', 'RESOLVED'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab)
                setLoading(true)
              }}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === tab ? '#fff' : '#555',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                padding: '0.5rem 1rem',
                position: 'relative',
                transition: 'color 0.2s'
              }}
            >
              {tab === 'LIVE' ? 'Live Now' : tab.charAt(0) + tab.slice(1).toLowerCase()}
              {activeTab === tab && (
                <div style={{
                  position: 'absolute',
                  bottom: '-1rem',
                  left: 0,
                  right: 0,
                  height: '2px',
                  backgroundColor: '#fff'
                }} />
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>Loading matches...</div>
        ) : matches.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5, border: '1px dashed #333', borderRadius: '12px' }}>
            No {activeTab.toLowerCase()} matches found at the moment.
          </div>
        ) : (
          <div className="matches-grid">
            {matches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                onBet={handleBetClick}
              />
            ))}
          </div>
        )}
      </div>

      {selectedBet && (
        <BetModal
          match={selectedBet.match}
          side={selectedBet.side}
          onClose={() => setSelectedBet(null)}
          onSuccess={() => {
            fetchMatches()
            // Could add a toast here
          }}
        />
      )}

      <style jsx>{`
        .matches-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }
      `}</style>
    </main>
  )
}
