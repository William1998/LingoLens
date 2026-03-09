import { SignJWT, jwtVerify } from 'jose'
import type { Session } from '@/types/auth'

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'lingolens-change-this-in-production-use-a-long-random-string'
)

const TOKEN_EXPIRY = '7d'

export async function signToken(session: Omit<Session, 'exp'>): Promise<string> {
    return new SignJWT({ ...session })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(TOKEN_EXPIRY)
        .sign(JWT_SECRET)
}

export async function verifyToken(token: string): Promise<Session | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET)
        return payload as unknown as Session
    } catch {
        return null
    }
}
