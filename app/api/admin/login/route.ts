import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const { password } = (await request.json()) as { password?: string }
  const expected = process.env.ADMIN_PASSWORD
  const token = process.env.ADMIN_SESSION_TOKEN

  if (!expected || !token) {
    return NextResponse.json(
      { error: "Admin env not set" },
      { status: 500 }
    )
  }

  if (!password || password !== expected) {
    return NextResponse.json({ error: "密码错误" }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set("admin-auth", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: 60 * 60 * 24 * 7,
  })
  return res
}
