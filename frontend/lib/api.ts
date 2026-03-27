import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const getMatches = async (status?: string) => {
  const response = await api.get('/api/matches', { params: { status } })
  return response.data
}

export const placeBet = async (betData: {
  matchId: string
  side: 'TEAM_A' | 'TEAM_B'
  amountInit: number
  txHash: string
  userAddress: string
}) => {
  const response = await api.post('/api/bets', betData)
  return response.data
}

export const getUserBets = async (address: string) => {
  const response = await api.get(`/api/bets/user/${address}`)
  return response.data
}

export const getLeaderboard = async (params: { limit?: number; offset?: number; period?: string } = {}) => {
  const response = await api.get('/api/leaderboard', { params })
  return response.data
}

export const getLeaderboardStats = async () => {
  const response = await api.get('/api/leaderboard/stats')
  return response.data
}

export const getUserStats = async (address: string) => {
  const response = await api.get(`/api/users/${address}/stats`)
  return response.data
}

export default api
