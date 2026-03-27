'use client'

import { useState } from 'react'
import { useInterwovenKit } from '@initia/interwovenkit-react'

export default function AutoSigningSession() {
  const kit = useInterwovenKit() as any
  const { address } = kit
  const { request: requestAutoSign, revoke: revokeAutoSign, isActive: isAutoSigning } = kit.autoSign || {}

  const [sessionActive, setSessionActive] = useState(false)
  const [loading, setLoading] = useState(false)

  async function enableAutoSigning() {
    if (!requestAutoSign) return
    setLoading(true)
    try {
      await requestAutoSign({
        description: 'Allow InitBet to place bets on your behalf',
        expirySeconds: 3600, // 1 hour session
        allowedMessages: ['/initia.move.v1.MsgExecute'],
      })
      setSessionActive(true)
    } catch (err) {
      console.error('Auto-sign request failed:', err)
    } finally {
      setLoading(false)
    }
  }

  async function disableAutoSigning() {
    if (!revokeAutoSign) return
    await revokeAutoSign()
    setSessionActive(false)
  }

  if (!address) return null

  return (
    <div style={{ padding: '1rem', border: '1px solid #333', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111' }}>
      <div>
        <div style={{ fontWeight: 'bold' }}>
          {sessionActive ? '⚡ Auto-signing active' : '⚡ Enable auto-signing'}
        </div>
        <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
          {sessionActive
            ? 'Bets placed instantly without wallet popup'
            : 'Sign bets automatically for 1 hour'}
        </div>
      </div>

      <button
        onClick={sessionActive ? disableAutoSigning : enableAutoSigning}
        disabled={loading || !requestAutoSign}
        style={{ backgroundColor: sessionActive ? '#333' : '#e0e0e0', color: sessionActive ? 'white' : 'black', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
      >
        {loading ? '...' : sessionActive ? 'Revoke' : 'Enable'}
      </button>
    </div>
  )
}
