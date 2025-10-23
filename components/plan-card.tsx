"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Calendar, MapPin, Users, CheckCircle2, Loader2 } from "lucide-react"

interface PlanCardProps {
  plan: any
  currentUserId: string
}

export function PlanCard({ plan, currentUserId }: PlanCardProps) {
  const [isAttending, setIsAttending] = useState(false)
  const [attendeeCount, setAttendeeCount] = useState(plan.plan_attendees?.[0]?.count || 0)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createBrowserClient()

  const handleAttendance = async () => {
    setIsLoading(true)
    try {
      if (isAttending) {
        // Remove attendance
        await supabase.from("plan_attendees").delete().match({
          plan_id: plan.id,
          user_id: currentUserId,
        })
        setIsAttending(false)
        setAttendeeCount((prev: number) => prev - 1)
      } else {
        // Add attendance
        await supabase.from("plan_attendees").insert({
          plan_id: plan.id,
          user_id: currentUserId,
        })
        setIsAttending(true)
        setAttendeeCount((prev: number) => prev + 1)
      }
      router.refresh()
    } catch (error) {
      console.error("[v0] Error updating attendance:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const eventDate = new Date(plan.event_date)
  const isCreator = plan.creator_id === currentUserId

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all border-2 border-border/50 hover:border-primary/30">
      <CardContent className="p-0">
        <Link href={`/plans/${plan.id}`}>
          {/* Map Preview */}
          {plan.location_lat && plan.location_lng && (
            <div className="relative h-48 bg-gradient-to-br from-primary/10 to-secondary/10">
              <iframe
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${plan.location_lng - 0.01},${plan.location_lat - 0.01},${plan.location_lng + 0.01},${plan.location_lat + 0.01}&layer=mapnik&marker=${plan.location_lat},${plan.location_lng}`}
                className="w-full h-full"
                style={{ border: 0 }}
                loading="lazy"
                title="Mapa de ubicación"
              />
            </div>
          )}

          <div className="p-4 space-y-4">
            {/* Creator Info */}
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10 ring-2 ring-primary/20">
                <AvatarImage src={plan.creator?.avatar_url || ""} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white font-semibold">
                  {plan.creator?.full_name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-semibold truncate">{plan.creator?.full_name}</span>
                  {plan.creator?.is_verified && (
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">@{plan.creator?.username}</p>
              </div>
            </div>

            {/* Plan Details */}
            <div>
              <h3 className="text-lg font-bold mb-1 line-clamp-2">{plan.title}</h3>
              {plan.description && <p className="text-sm text-muted-foreground line-clamp-2">{plan.description}</p>}
            </div>

            {/* Date and Location */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                <Calendar className="w-3.5 h-3.5" />
                {eventDate.toLocaleDateString("es-ES", { month: "short", day: "numeric" })}
              </Badge>
              {plan.location_name && (
                <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[150px]">{plan.location_name}</span>
                </Badge>
              )}
            </div>

            {/* Attendees Count */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span className="font-medium">
                {attendeeCount} {attendeeCount === 1 ? "persona asistirá" : "personas asistirán"}
              </span>
            </div>
          </div>
        </Link>

        {/* Actions */}
        {!isCreator && (
          <div className="px-4 pb-4">
            <Button
              onClick={handleAttendance}
              disabled={isLoading}
              variant={isAttending ? "outline" : "default"}
              className={`w-full h-11 font-semibold transition-all ${
                isAttending
                  ? "border-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                  : "bg-gradient-to-r from-primary to-secondary hover:opacity-90"
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Cargando...
                </>
              ) : isAttending ? (
                "No asistiré"
              ) : (
                "Asistiré"
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
