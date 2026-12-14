import { NextRequest } from 'next/server'
import { proxyToBackend } from '@/lib/server/backendProxy'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Signed-in users: form defaults from their own CreditKlick profile (backend, needs Authorization)
export async function GET(request: NextRequest) {
    return proxyToBackend(request, '/loans/prefill', 'GET')
}
