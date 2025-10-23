"use client"

import { Button } from "@/components/ui/button"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Check, X, Loader2 } from "lucide-react"

interface AttendanceButtonProps {
  planId: string
  userId: string
  initialIsAttending: boolean
}

export function AttendanceButton({ planId, userId, initialIsAttending }: AttendanceButtonProps) {
  const [isAttending, setIsAttending] = useState(initialIsAttending)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createBrowserClient()

  const handleAttendance = async () => {
    setIsLoading(true)
    try {
      if (isAttending) {
        // Remove attendance
        await supabase.from("plan_attendees").delete().match({
          plan_id: planId,
          user_id: userId,
        })
        setIsAttending(false)
      } else {
        // Add attendance
        await supabase.from("plan_attendees").insert({
          plan_id: planId,
          user_id: userId,
        })
        setIsAttending(true)
      }
      router.refresh()
    } catch (error) {
      console.error("[v0] Error updating attendance:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleAttendance}
      disabled={isLoading}
      variant={isAttending ? "outline" : "default"}
      className={`w-full h-12 text-base font-semibold transition-all ${
        isAttending
          ? "border-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
          : "bg-gradient-to-r from-primary to-secondary hover:opacity-90"
      }`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          Cargando...
        </>
      ) : isAttending ? (
        <>
          <X className="w-5 h-5 mr-2" />
          No asistiré
        </>
      ) : (
        <>
          <Check className="w-5 h-5 mr-2" />
          Asistiré
        </>
      )}
    </Button>
  )
}
