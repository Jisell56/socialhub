"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import Link from "next/link"
import { Heart, MessageCircle, UserPlus, Mail, Loader2, Bell } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"

interface Notification {
  id: string
  type: string
  read: boolean
  created_at: string
  actor: {
    username: string
    full_name: string
    avatar_url: string | null
  }
  post_id: string | null
  comment_id: string | null
}

export function NotificationsList({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    async function fetchNotifications() {
      const { data, error } = await supabase
        .from("notifications")
        .select(
          `
          id,
          type,
          read,
          created_at,
          actor:actor_id (
            username,
            full_name,
            avatar_url
          ),
          post_id,
          comment_id
        `,
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50)

      if (!error && data) {
        setNotifications(data as any)
      }
      setLoading(false)
    }

    fetchNotifications()

    // Suscribirse a nuevas notificaciones
    const channel = supabase
      .channel("notifications-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          fetchNotifications()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, supabase])

  async function markAsRead(notificationId: string) {
    await supabase.from("notifications").update({ read: true }).eq("id", notificationId)

    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
  }

  async function markAllAsRead() {
    await supabase.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false)

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function getNotificationIcon(type: string) {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-secondary" fill="currentColor" />
      case "comment":
        return <MessageCircle className="w-5 h-5 text-primary" />
      case "follow":
        return <UserPlus className="w-5 h-5 text-accent" />
      case "message":
        return <Mail className="w-5 h-5 text-primary" />
      default:
        return null
    }
  }

  function getNotificationText(notification: Notification) {
    switch (notification.type) {
      case "like":
        return "le gustó tu publicación"
      case "comment":
        return "comentó en tu publicación"
      case "follow":
        return "comenzó a seguirte"
      case "message":
        return "te envió un mensaje"
      default:
        return ""
    }
  }

  function getNotificationLink(notification: Notification) {
    switch (notification.type) {
      case "like":
      case "comment":
        return `/post/${notification.post_id}`
      case "follow":
        return `/profile/${notification.actor.username}`
      case "message":
        return `/messages`
      default:
        return "#"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
          <Bell className="w-10 h-10 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No tienes notificaciones</h3>
        <p className="text-muted-foreground text-center">Cuando alguien interactúe con tu contenido, lo verás aquí</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-border">
      {notifications.some((n) => !n.read) && (
        <div className="px-4 py-3 bg-muted/30">
          <button
            onClick={markAllAsRead}
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            Marcar todas como leídas
          </button>
        </div>
      )}

      {notifications.map((notification) => (
        <Link
          key={notification.id}
          href={getNotificationLink(notification)}
          onClick={() => !notification.read && markAsRead(notification.id)}
          className={`flex items-start gap-3 px-4 py-4 hover:bg-muted/50 transition-colors ${
            !notification.read ? "bg-primary/5" : ""
          }`}
        >
          <div className="flex-shrink-0 mt-1">{getNotificationIcon(notification.type)}</div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {notification.actor.avatar_url ? (
                <img
                  src={notification.actor.avatar_url || "/placeholder.svg"}
                  alt={notification.actor.full_name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-semibold">
                  {notification.actor.full_name[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-semibold">{notification.actor.full_name}</span>{" "}
                  <span className="text-muted-foreground">{getNotificationText(notification)}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: es })}
                </p>
              </div>
            </div>
          </div>

          {!notification.read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />}
        </Link>
      ))}
    </div>
  )
}
