import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth
  const user = session?.user as any

  // Auth required routes
  const authRequired = ['/dashboard', '/booking']
  const adminRequired = ['/admin']

  const needsAuth = authRequired.some(p => pathname.startsWith(p))
  const needsAdmin = adminRequired.some(p => pathname.startsWith(p))

  if (needsAuth && !session) {
    const url = new URL('/login', req.url)
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  if (needsAdmin) {
    if (!session) {
      const url = new URL('/login', req.url)
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
    if (!['admin', 'staff', 'agen'].includes(user?.role)) {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }
  }

  // Already logged in, redirect away from auth pages
  if (session && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
}
