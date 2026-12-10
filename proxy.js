import { NextResponse } from 'next/server'
import { jwtDecode } from 'jwt-decode'

const FREELANCER_HOME = '/nx/findwork'
const CLIENT_HOME = '/nx/client/dashboard'

// Freelancer-only pages
// NOTE: '/profile' blocks clients too (kept from your original). Confirm that's intended.
const freelancerOnly = ['/earnings', '/profile', '/nx/findwork']

// Client-only pages
const clientOnly = ['/nx/client', '/nx/browse/talent', '/nx/post-job']

// Pages that require a token
const protectedRoutes = [
'/profile',
'/settings',
'/messages',
'/notifications',
'/my-offers',
'/earnings',
'/hire',
'/findworks',
'/nx/findwork',
'/nx/post-job',
'/nx/client',
'/nx/browse/talent',
// '/nx/projects', // add if these pages must require login
]

const authPages = ['/login', '/register', '/sign']

// Matches whole path segments only: '/hire' matches '/hire' and '/hire/1', not '/hired'
const matches = (routes, pathname) =>
routes.some((route) => pathname === route || pathname.startsWith(route + '/'))

const homeFor = (role) => {
if (role === 'freelancer') return FREELANCER_HOME
if (role === 'client') return CLIENT_HOME
return '/'
}

// UX routing only. decoded.role is NOT verified here (no signature check),
// so the backend must enforce authentication, role and ownership on every endpoint.
export function proxy(request) {
const token = request.cookies.get('authToken')?.value
const { pathname } = request.nextUrl

const isProtectedRoute = matches(protectedRoutes, pathname)
const isFreelancerRoute = matches(freelancerOnly, pathname)
const isClientRoute = matches(clientOnly, pathname)
const isAuthPage = authPages.includes(pathname)
const isHomePage = pathname === '/'

if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
}

if (!token) return NextResponse.next()

let decoded
try {
    decoded = jwtDecode(token)
    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
    throw new Error('Expired token')
    }
} catch {
    const response =
    isAuthPage || isHomePage
        ? NextResponse.next()
        : NextResponse.redirect(new URL('/login', request.url))
    response.cookies.delete('authToken')
    return response
}

const userRole = decoded.role

if (userRole === 'client' && isFreelancerRoute) {
    return NextResponse.redirect(new URL(CLIENT_HOME, request.url))
}
if (userRole === 'freelancer' && isClientRoute) {
    return NextResponse.redirect(new URL(FREELANCER_HOME, request.url))
}

// Logged-in users: home page and auth pages go to their dashboard
if (isHomePage || isAuthPage) {
    return NextResponse.redirect(new URL(homeFor(userRole), request.url))
}

return NextResponse.next()
}

export const config = {
matcher: [
    '/',
    '/login',
    '/register',
    '/sign',
    '/profile/:path*',
    '/settings/:path*',
    '/messages/:path*',
    '/notifications/:path*',
    '/my-offers/:path*',
    '/earnings/:path*',
    '/hire/:path*',
    '/findworks/:path*',
    '/nx/:path*',
],
}