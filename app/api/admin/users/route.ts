import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { createUser, getAllUsers, setUserActive, getUserByUsername } from '@/lib/db'
import { hashPassword } from '@/lib/auth/password'

function requireAdmin(session: Awaited<ReturnType<typeof getSession>>) {
    if (!session || session.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }
    return null
}

// GET /api/admin/users — list all users
export async function GET() {
    const session = await getSession()
    const err = requireAdmin(session)
    if (err) return err

    const users = getAllUsers().map(u => ({
        id: u.id,
        username: u.username,
        displayName: u.display_name,
        role: u.role,
        isActive: !!u.is_active,
        createdAt: u.created_at,
    }))

    return NextResponse.json(users)
}

// POST /api/admin/users — create a new user
export async function POST(request: NextRequest) {
    const session = await getSession()
    const err = requireAdmin(session)
    if (err) return err

    const { username, password, displayName, role = 'user' } = await request.json()

    if (!username || !password || !displayName) {
        return NextResponse.json({ error: 'username, password, and displayName are required' }, { status: 400 })
    }

    const existing = getUserByUsername(username)
    if (existing) {
        return NextResponse.json({ error: `Username "${username}" already taken` }, { status: 409 })
    }

    const hash = await hashPassword(password)
    const user = createUser(username, hash, displayName, role)

    return NextResponse.json({
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        isActive: true,
        createdAt: user.created_at,
    }, { status: 201 })
}

// PATCH /api/admin/users — toggle user active status
export async function PATCH(request: NextRequest) {
    const session = await getSession()
    const err = requireAdmin(session)
    if (err) return err

    const { userId, isActive } = await request.json()
    if (typeof userId !== 'number' || typeof isActive !== 'boolean') {
        return NextResponse.json({ error: 'userId and isActive required' }, { status: 400 })
    }

    setUserActive(userId, isActive)
    return NextResponse.json({ success: true })
}
