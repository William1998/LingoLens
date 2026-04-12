import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth/jwt'

const PUBLIC_PATHS = ['/login', '/api/auth/login']

// Pages that don't require onboarding to be complete
const ONBOARDING_EXEMPT = ['/onboarding', '/settings', '/api/']

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Allow public paths and static files
    if (
        PUBLIC_PATHS.some(p => pathname.startsWith(p)) ||
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon')
    ) {
        return NextResponse.next()
    }

    const token = request.cookies.get('lingolens_session')?.value

    if (!token) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    const session = await verifyToken(token)
    if (!session) {
        const response = NextResponse.redirect(new URL('/login', request.url))
        response.cookies.delete('lingolens_session')
        return response
    }

    // API routes — check admin separately, then pass through
    if (pathname.startsWith('/api/')) {
        if (pathname.startsWith('/api/admin') && session.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }
        return NextResponse.next()
    }

    // Admin page guard
    if (pathname.startsWith('/admin') && session.role !== 'admin') {
        return NextResponse.redirect(new URL('/', request.url))
    }

    // Onboarding redirect — skip for exempt paths
    const isExempt = ONBOARDING_EXEMPT.some(p => pathname.startsWith(p))
    if (!isExempt) {
        const onboardingCookie = request.cookies.get('lingolens_onboarded')?.value
        if (!onboardingCookie) {
            try {
                const prefsRes = await fetch(new URL('/api/user/preferences', request.url), {
                    headers: { Cookie: `lingolens_session=${token}` },
                })
                if (prefsRes.ok) {
                    const prefs = await prefsRes.json()
                    if (!prefs.onboardingCompleted) {
                        return NextResponse.redirect(new URL('/onboarding', request.url))
                    }
                    // Cache the result in a cookie so we skip the API call next time
                    const response = NextResponse.next()
                    response.cookies.set('lingolens_onboarded', '1', {
                        httpOnly: true,
                        maxAge: 60 * 60 * 24 * 365,
                        path: '/',
                    })
                    return response
                }
            } catch {
                // Silently proceed if check fails
            }
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|public|fonts|videos).*)',
    ],
}
