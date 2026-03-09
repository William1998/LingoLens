import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth/jwt'

const PUBLIC_PATHS = ['/login', '/api/auth/login']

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

    // Check admin routes
    if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
        if (session.role !== 'admin') {
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|public).*)',
    ],
}
