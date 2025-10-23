"use client"

import { useState } from "react"
import { Button } from "./ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface MessageRequestActionsProps {
  requestId: string
  senderId: string
}

export function MessageRequestActions({ requestId, senderId }: MessageRequestActionsProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleAccept = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      await supabase.from("message_requests").update({ status: "accepted" }).eq("id", requestId)

      router.push(`/messages/${senderId}`)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error accepting request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReject = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      await supabase.from("message_requests").update({ status: "rejected" }).eq("id", requestId)

      router.push("/messages")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error rejecting request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex gap-3">
      <Button onClick={handleReject} variant="outline" className="flex-1 bg-transparent" disabled={isLoading}>
        Rechazar
      </Button>
      <Button onClick={handleAccept} className="flex-1" disabled={isLoading}>
        {isLoading ? "Cargando..." : "Aceptar"}
      </Button>
    </div>
  )
}
