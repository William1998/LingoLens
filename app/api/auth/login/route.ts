import { NextRequest, NextResponse } from 'next/server'
import { getUserByUsername } from '@/lib/db'
import { verifyPassword } from '@/lib/auth/password'
import { createSession } from '@/lib/auth/session'

export async function POST(request: NextRequest) {
    try {
        const { username, password } = await request.json()

        if (!username || !password) {
            return NextResponse.json({ error: 'Username and password required' }, { status: 400 })
        }

        const user = getUserByUsername(username)

        if (!user || !user.is_active) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
        }

        const valid = await verifyPassword(password, user.password_hash)
        if (!valid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
        }

        await createSession({
            userId: user.id,
            username: user.username,
            displayName: user.display_name,
            role: user.role,
        })

        return NextResponse.json({
            user: {
                id: user.id,
                username: user.username,
                displayName: user.display_name,
                role: user.role,
            }
        })
    } catch (error) {
        console.error('Login error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
