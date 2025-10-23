import { createServerClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { AttendanceButton } from "@/components/attendance-button"
import { Calendar, Clock, MapPin, Users, CheckCircle2 } from "lucide-react"

export default async function PlanDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get plan details
  const { data: plan, error } = await supabase
    .from("plans")
    .select(
      `
      *,
      creator:profiles!plans_creator_id_fkey(id, username, full_name, avatar_url, is_verified)
    `,
    )
    .eq("id", params.id)
    .single()

  if (error || !plan) {
    notFound()
  }

  // Get attendees
  const { data: attendees } = await supabase
    .from("plan_attendees")
    .select(
      `
      *,
      user:profiles(id, username, full_name, avatar_url, is_verified)
    `,
    )
    .eq("plan_id", params.id)

  // Check if current user is attending
  const isAttending = attendees?.some((a) => a.user_id === user.id) || false
  const isCreator = plan.creator_id === user.id

  const eventDate = new Date(plan.event_date)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-20">
      <div className="max-w-2xl mx-auto">
        {/* Map */}
        {plan.location_lat && plan.location_lng && (
          <div className="relative h-72 bg-muted border-b-4 border-primary/20">
            <iframe
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${plan.location_lng - 0.01},${plan.location_lat - 0.01},${plan.location_lng + 0.01},${plan.location_lat + 0.01}&layer=mapnik&marker=${plan.location_lat},${plan.location_lng}`}
              className="w-full h-full"
              style={{ border: 0 }}
              loading="lazy"
              title="Mapa de ubicación del evento"
            />
          </div>
        )}

        <div className="p-4 space-y-4">
          {/* Plan Details */}
          <Card className="border-2 border-border/50 shadow-lg">
            <CardContent className="pt-6 space-y-6">
              {/* Creator */}
              <Link
                href={`/profile/${plan.creator.username}`}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors -mx-3"
              >
                <Avatar className="w-14 h-14 ring-2 ring-primary/20">
                  <AvatarImage src={plan.creator.avatar_url || ""} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white font-semibold text-lg">
                    {plan.creator.full_name?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg truncate">{plan.creator.full_name}</span>
                    {plan.creator.is_verified && (
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" fill="currentColor" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">@{plan.creator.username}</p>
                </div>
              </Link>

              {/* Title and Description */}
              <div className="space-y-3">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {plan.title}
                </h1>
                {plan.description && <p className="text-base text-foreground/80 leading-relaxed">{plan.description}</p>}
              </div>

              {/* Date and Location Info */}
              <div className="space-y-3 p-4 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5 border-2 border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Fecha</p>
                    <p className="font-semibold">
                      {eventDate.toLocaleDateString("es-ES", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Hora</p>
                    <p className="font-semibold">
                      {eventDate.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>

                {plan.location_name && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground font-medium">Ubicación</p>
                      <p className="font-semibold truncate">{plan.location_name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Attendance Button */}
              {!isCreator && <AttendanceButton planId={plan.id} userId={user.id} initialIsAttending={isAttending} />}

              {isCreator && (
                <Badge variant="secondary" className="w-full justify-center py-3 text-base">
                  <Users className="w-4 h-4 mr-2" />
                  Eres el organizador
                </Badge>
              )}
            </CardContent>
          </Card>

          {/* Attendees */}
          <Card className="border-2 border-border/50 shadow-lg">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Users className="w-6 h-6 text-primary" />
                  Asistentes
                </h2>
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {attendees?.length || 0}
                </Badge>
              </div>

              {attendees && attendees.length > 0 ? (
                <div className="space-y-2">
                  {attendees.map((attendee) => (
                    <Link
                      key={attendee.id}
                      href={`/profile/${attendee.user.username}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors border-2 border-transparent hover:border-primary/20"
                    >
                      <Avatar className="w-12 h-12 ring-2 ring-border">
                        <AvatarImage src={attendee.user.avatar_url || ""} />
                        <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white font-semibold">
                          {attendee.user.full_name?.[0] || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold truncate">{attendee.user.full_name}</span>
                          {attendee.user.is_verified && (
                            <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">@{attendee.user.username}</p>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                    <Users className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Aún no hay asistentes confirmados</p>
                  <p className="text-xs text-muted-foreground mt-1">¡Sé el primero en confirmar!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
