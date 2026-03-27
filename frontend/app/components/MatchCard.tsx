'use client'

import React from 'react'

export interface Match {
  id: string
  teamA: string
  teamB: string
  teamAOdds: number
  teamBOdds: number
  status: 'UPCOMING' | 'LIVE' | 'RESOLVED'
  winner?: 'TEAM_A' | 'TEAM_B'
  tournament: string
  totalPoolInit: number
  teamAPool: number
  teamBPool: number
  startTime: string
}

interface MatchCardProps {
  match: Match
  onBet: (match: Match, side: 'TEAM_A' | 'TEAM_B') => void
}

export default function MatchCard({ match, onBet }: MatchCardProps) {
  const isLive = match.status === 'LIVE'
  const isResolved = match.status === 'RESOLVED'

  return (
    <div style={{
      backgroundColor: '#111',
      border: '1px solid #333',
      borderRadius: '12px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{
          fontSize: '0.75rem',
          backgroundColor: '#222',
          padding: '0.25rem 0.5rem',
          borderRadius: '4px',
          color: '#aaa',
          fontWeight: 'bold'
        }}>
          {match.tournament}
        </span>

        {isLive && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ff4d4f', fontSize: '0.8rem', fontWeight: 'bold' }}>
            <span className="pulse-dot" style={{
              width: '8px',
              height: '8px',
              backgroundColor: '#ff4d4f',
              borderRadius: '50%',
              display: 'inline-block',
              boxShadow: '0 0 8px #ff4d4f',
            }} />
            LIVE
          </div>
        )}

        {match.status === 'UPCOMING' && (
          <span style={{ fontSize: '0.8rem', color: '#aaa' }}>
            {new Date(match.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </span>
        )}

        {isResolved && (
          <span style={{ fontSize: '0.8rem', color: '#52c41a', fontWeight: 'bold' }}>RESOLVED</span>
        )}
      </div>

      <div style={{ textAlign: 'center', margin: '0.5rem 0' }}>
        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: isResolved && match.winner === 'TEAM_A' ? '#52c41a' : 'inherit' }}>{match.teamA}</span>
          <span style={{ fontSize: '0.9rem', color: '#555' }}>vs</span>
          <span style={{ color: isResolved && match.winner === 'TEAM_B' ? '#52c41a' : 'inherit' }}>{match.teamB}</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.9rem', opacity: 0.8 }}>
        <div>Pool: <span style={{ fontWeight: 'bold', color: '#fff' }}>{match.totalPoolInit.toFixed(1)} INIT</span></div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <button
          onClick={() => onBet(match, 'TEAM_A')}
          disabled={isResolved}
          style={{
            flex: 1,
            backgroundColor: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '8px',
            padding: '0.75rem',
            cursor: isResolved ? 'default' : 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.25rem'
          }}
        >
          <span style={{ fontSize: '0.7rem', color: '#888' }}>Bet on {match.teamA}</span>
          <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '1.1rem' }}>{match.teamAOdds.toFixed(2)}x</span>
        </button>

        <button
          onClick={() => onBet(match, 'TEAM_B')}
          disabled={isResolved}
          style={{
            flex: 1,
            backgroundColor: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '8px',
            padding: '0.75rem',
            cursor: isResolved ? 'default' : 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.25rem'
          }}
        >
          <span style={{ fontSize: '0.7rem', color: '#888' }}>Bet on {match.teamB}</span>
          <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '1.1rem' }}>{match.teamBOdds.toFixed(2)}x</span>
        </button>
      </div>

      <style jsx>{`
        .pulse-dot {
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.2); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  )
}
