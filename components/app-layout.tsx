"use client"

import type React from "react"

import { usePathname } from "next/navigation"
import { BottomNav } from "./bottom-nav"
import { createBrowserClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname()
  const [username, setUsername] = useState<string>("")
  const supabase = createBrowserClient()

  useEffect(() => {
    async function getProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("username").eq("id", user.id).single()
        if (profile) {
          setUsername(profile.username)
        }
      }
    }
    getProfile()
  }, [supabase])

  // Rutas que NO deben mostrar el bottom nav
  const noNavRoutes = ["/", "/auth/login", "/auth/sign-up", "/auth/sign-up-success", "/auth/error"]

  const showNav = !noNavRoutes.includes(pathname)

  return (
    <>
      <div className={showNav ? "pb-nav" : ""}>{children}</div>
      {showNav && <BottomNav currentPath={pathname} username={username} />}
    </>
  )
}
