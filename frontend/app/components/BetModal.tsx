'use client'

import React, { useState, useEffect } from 'react'
import { Match } from './MatchCard'
import { placeBet } from '../../lib/api'
import { useStore } from '../../lib/store'
import { useInterwovenKit } from '@initia/interwovenkit-react'

interface BetModalProps {
  match: Match
  side: 'TEAM_A' | 'TEAM_B'
  onClose: () => void
  onSuccess: () => void
}

export default function BetModal({ match, side, onClose, onSuccess }: BetModalProps) {
  const [amount, setAmount] = useState<string>('1.0')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { address } = useStore()
  const kit = useInterwovenKit() as any
  const isAutoSigning = kit.autoSign?.isActive

  const odds = side === 'TEAM_A' ? match.teamAOdds : match.teamBOdds
  const teamName = side === 'TEAM_A' ? match.teamA : match.teamB

  const amountNum = parseFloat(amount) || 0
  const potentialWin = amountNum * odds * 0.98

  const handlePlaceBet = async () => {
    if (!address) {
      setError('Please connect your wallet first')
      return
    }

    if (amountNum < 0.1 || amountNum > 10000) {
      setError('Amount must be between 0.1 and 10,000 INIT')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // In a real app, we would use the kit to sign a transaction here
      // For this task, we use a mock tx hash as specified in the requirements
      const txHash = 'mock_' + Date.now()

      await placeBet({
        matchId: match.id,
        side,
        amountInit: amountNum,
        txHash,
        userAddress: address
      })

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to place bet')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        backgroundColor: '#111',
        border: '1px solid #333',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '400px',
        padding: '2rem',
        position: 'relative'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            color: '#888',
            fontSize: '1.5rem',
            cursor: 'pointer'
          }}
        >
          ×
        </button>

        <h2 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Place Bet</h2>
        <p style={{ color: '#888', marginBottom: '1.5rem' }}>
          {match.teamA} vs {match.teamB}
        </p>

        <div style={{
          backgroundColor: '#1a1a1a',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #333',
          marginBottom: '1.5rem'
        }}>
          <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.25rem' }}>Selected Team</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{teamName}</span>
            <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{odds.toFixed(2)}x</span>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', color: '#888', marginBottom: '0.5rem' }}>
            Amount (INIT)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: '#080c14',
              border: '1px solid #333',
              borderRadius: '8px',
              padding: '0.75rem',
              color: 'white',
              fontSize: '1.1rem',
              outline: 'none'
            }}
            min="0.1"
            max="10000"
            step="0.1"
          />
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          fontSize: '0.9rem'
        }}>
          <span style={{ color: '#888' }}>Potential Win:</span>
          <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '1.1rem' }}>
            {potentialWin.toFixed(2)} INIT
          </span>
        </div>

        {error && (
          <div style={{ color: '#ff4d4f', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <button
          onClick={handlePlaceBet}
          disabled={loading || !address}
          style={{
            width: '100%',
            backgroundColor: isAutoSigning ? '#52c41a' : '#fff',
            color: isAutoSigning ? 'white' : 'black',
            border: 'none',
            borderRadius: '8px',
            padding: '1rem',
            fontWeight: 'bold',
            fontSize: '1rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading || !address ? 0.7 : 1,
            transition: 'all 0.2s'
          }}
        >
          {loading ? 'Processing...' : (
            isAutoSigning ? '⚡ Place Instantly' : 'Place Bet (requires signature)'
          )}
        </button>

        {!address && (
          <p style={{ fontSize: '0.75rem', color: '#ff4d4f', textAlign: 'center', marginTop: '0.5rem' }}>
            Connect wallet to bet
          </p>
        )}
      </div>
    </div>
  )
}
