"use client"

import Link from "next/link"
import { Home, Search, PlusCircle, User, Bell, MapPin } from "lucide-react"
import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"

interface BottomNavProps {
  currentPath: string
  username?: string
}

export function BottomNav({ currentPath, username }: BottomNavProps) {
  const [unreadCount, setUnreadCount] = useState(0)
  const supabase = createBrowserClient()

  useEffect(() => {
    async function getUnreadCount() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        const { count } = await supabase
          .from("notifications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("read", false)

        setUnreadCount(count || 0)
      }
    }

    getUnreadCount()

    // Suscribirse a cambios en notificaciones
    const channel = supabase
      .channel("notifications-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
        },
        () => {
          getUnreadCount()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border z-50 shadow-lg">
      <div className="max-w-2xl mx-auto px-2 py-2">
        <div className="flex items-center justify-around">
          <Link
            href="/feed"
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              currentPath === "/feed"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs font-medium">Inicio</span>
          </Link>

          <Link
            href="/discover"
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              currentPath === "/discover"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Search className="w-6 h-6" />
            <span className="text-xs font-medium">Buscar</span>
          </Link>

          <Link
            href="/create-post"
            className="flex items-center justify-center -mt-6 bg-gradient-to-br from-primary to-secondary p-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
          >
            <PlusCircle className="w-7 h-7 text-white" />
          </Link>

          <Link
            href="/plans"
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              currentPath === "/plans"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <MapPin className="w-6 h-6" />
            <span className="text-xs font-medium">Planes</span>
          </Link>

          <Link
            href="/notifications"
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all relative ${
              currentPath === "/notifications"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-2 bg-secondary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
            <span className="text-xs font-medium">Alertas</span>
          </Link>

          <Link
            href={`/profile/${username}`}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              currentPath.startsWith("/profile")
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs font-medium">Perfil</span>
          </Link>
        </div>
      </div>
    </nav>
  )
}
