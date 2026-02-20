import { NextResponse, type NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 允许登录页通过
  if (pathname.startsWith("/admin/login")) {
    return NextResponse.next()
  }

  // 检查 admin 路由的鉴权
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get("admin-auth")?.value
    const expected = process.env.ADMIN_SESSION_TOKEN

    if (!expected || token !== expected) {
      const loginUrl = new URL("/admin/login", request.url)
      loginUrl.searchParams.set("next", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*"],
}
