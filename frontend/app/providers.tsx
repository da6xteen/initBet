'use client'

import { useState, useEffect, ReactNode } from 'react'
import {
  InterwovenKitProvider,
  initiaPrivyWalletConnector,
  injectStyles,
  MAINNET,
  TESTNET,
} from '@initia/interwovenkit-react'
import interwovenKitStyles from '@initia/interwovenkit-react/styles.js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider, createConfig, http } from 'wagmi'
import { mainnet } from 'wagmi/chains'

const queryClient = new QueryClient()
const isMainnet = process.env.NEXT_PUBLIC_INITIA_NETWORK === 'mainnet'
const interwovenConfig = isMainnet ? MAINNET : TESTNET

const wagmiConfig = createConfig({
  connectors: [initiaPrivyWalletConnector],
  chains: [mainnet],
  transports: {
    [mainnet.id]: http(),
  },
})

export default function Providers({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    injectStyles(interwovenKitStyles)
    setMounted(true)
  }, [])

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <InterwovenKitProvider {...interwovenConfig}>
          {mounted ? children : <div style={{ visibility: 'hidden' }}>{children}</div>}
        </InterwovenKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
