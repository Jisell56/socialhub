import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  console.log("[v0] Middleware ejecutándose en:", pathname)

  // 🔥 EXCLUIR RUTAS TÉCNICAS DE VERCEL Y NEXT.JS
  if (pathname.startsWith('/_vercel') || pathname.startsWith('/_next') || pathname.includes('.')) {
    console.log("[v0] Ignorando ruta técnica:", pathname)
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  console.log("[v0] Usuario:", user ? `Autenticado (${user.email})` : "No autenticado")
  console.log("[v0] Pathname:", pathname)

  const publicRoutes = ["/", "/auth/login", "/auth/sign-up", "/auth/error", "/auth/sign-up-success"]
  const isPublicRoute = publicRoutes.some((route) => pathname === route)

  console.log("[v0] Es ruta pública:", isPublicRoute)

  if (!user && !isPublicRoute) {
    console.log("[v0] Redirigiendo a /auth/login porque no hay usuario y no es ruta pública")
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  // 🔥 EVITAR REDIRECCIÓN INFINITA: Si el usuario está autenticado y trata de acceder a /auth/login, redirigir al dashboard
  if (user && pathname.startsWith('/auth/')) {
    console.log("[v0] Usuario autenticado intentando acceder a ruta de auth, redirigiendo a /")
    const url = request.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url)
  }

  console.log("[v0] Permitiendo acceso a:", pathname)
  return supabaseResponse
}

// 🔥 CONFIGURAR MATCHER PARA EXCLUIR RUTAS TÉCNICAS
export const config = {
  matcher: [
    /*
     * Excluir:
     * - API routes (api/)
     * - Rutas estáticas (_next/static, _next/image, favicon.ico, etc.)
     * - Rutas de Vercel (_vercel)
     * - Archivos estáticos (.*\\..*)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|_vercel|.*\\..*).*)',
  ],
}
