import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { getUserFavorites, setUserFavorites } from '@/lib/db'

export async function GET() {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const raw = getUserFavorites(session.userId)
    const data = JSON.parse(raw)
    return NextResponse.json(data)
}

export async function PUT(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    setUserFavorites(session.userId, JSON.stringify(body))
    return NextResponse.json({ success: true })
}
