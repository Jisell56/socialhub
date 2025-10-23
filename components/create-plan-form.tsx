"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { MapPin, Calendar, Share2, Loader2 } from "lucide-react"

interface CreatePlanFormProps {
  userId: string
}

export function CreatePlanForm({ userId }: CreatePlanFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [eventDate, setEventDate] = useState("")
  const [locationName, setLocationName] = useState("")
  const [locationLat, setLocationLat] = useState("")
  const [locationLng, setLocationLng] = useState("")
  const [shareAsPost, setShareAsPost] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationLat(position.coords.latitude.toString())
          setLocationLng(position.coords.longitude.toString())
        },
        (error) => {
          console.error("[v0] Error getting location:", error)
          setError("No se pudo obtener tu ubicación")
        },
      )
    } else {
      setError("Tu navegador no soporta geolocalización")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      setError("El título es obligatorio")
      return
    }

    setIsLoading(true)
    setError(null)

    const supabase = createBrowserClient()

    try {
      // Create plan
      const { data: plan, error: planError } = await supabase
        .from("plans")
        .insert({
          creator_id: userId,
          title: title.trim(),
          description: description.trim() || null,
          event_date: eventDate,
          location_name: locationName.trim() || null,
          location_lat: locationLat ? Number.parseFloat(locationLat) : null,
          location_lng: locationLng ? Number.parseFloat(locationLng) : null,
        })
        .select()
        .single()

      if (planError) throw planError

      // Share as post if requested
      if (shareAsPost) {
        const postCaption = `📍 ${title}\n\n${description}\n\n📅 ${new Date(eventDate).toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}\n${locationName ? `\n📌 ${locationName}` : ""}`

        await supabase.from("posts").insert({
          user_id: userId,
          caption: postCaption,
          plan_id: plan.id,
        })
      }

      router.push(`/plans/${plan.id}`)
      router.refresh()
    } catch (error: unknown) {
      console.error("[v0] Error creating plan:", error)
      setError(error instanceof Error ? error.message : "Error al crear el plan")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card className="border-2 border-border/50 shadow-lg">
        <CardContent className="pt-6 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-base font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Título del plan *
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Picnic en el parque"
              required
              className="h-12 text-base border-2 focus:border-primary transition-colors"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-base font-semibold">
              Descripción
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe tu plan..."
              rows={4}
              className="resize-none text-base border-2 focus:border-primary transition-colors"
            />
          </div>

          {/* Event Date */}
          <div className="space-y-2">
            <Label htmlFor="eventDate" className="text-base font-semibold">
              Fecha y hora *
            </Label>
            <Input
              id="eventDate"
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
              className="h-12 text-base border-2 focus:border-primary transition-colors"
            />
          </div>

          {/* Location */}
          <div className="space-y-4">
            <Label className="text-base font-semibold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Ubicación
            </Label>

            <div className="space-y-3">
              <Input
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Nombre del lugar"
                className="h-12 text-base border-2 focus:border-primary transition-colors"
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  value={locationLat}
                  onChange={(e) => setLocationLat(e.target.value)}
                  placeholder="Latitud"
                  type="number"
                  step="any"
                  className="h-12 text-base border-2 focus:border-primary transition-colors"
                />
                <Input
                  value={locationLng}
                  onChange={(e) => setLocationLng(e.target.value)}
                  placeholder="Longitud"
                  type="number"
                  step="any"
                  className="h-12 text-base border-2 focus:border-primary transition-colors"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={handleGetLocation}
                className="w-full h-12 border-2 hover:border-primary hover:bg-primary/5 transition-all bg-transparent"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Usar mi ubicación actual
              </Button>
            </div>

            {/* Map Preview */}
            {locationLat && locationLng && (
              <div className="relative h-64 rounded-xl overflow-hidden border-2 border-border shadow-md">
                <iframe
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number.parseFloat(locationLng) - 0.01},${Number.parseFloat(locationLat) - 0.01},${Number.parseFloat(locationLng) + 0.01},${Number.parseFloat(locationLat) + 0.01}&layer=mapnik&marker=${locationLat},${locationLng}`}
                  className="w-full h-full"
                  style={{ border: 0 }}
                  loading="lazy"
                  title="Mapa de ubicación"
                />
              </div>
            )}
          </div>

          {/* Share as Post */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border-2 border-border">
            <input
              type="checkbox"
              id="shareAsPost"
              checked={shareAsPost}
              onChange={(e) => setShareAsPost(e.target.checked)}
              className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-2 focus:ring-primary cursor-pointer"
            />
            <Label htmlFor="shareAsPost" className="cursor-pointer flex items-center gap-2 text-base font-medium">
              <Share2 className="w-4 h-4 text-primary" />
              Compartir como publicación
            </Label>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-destructive/10 border-2 border-destructive/20">
              <p className="text-sm font-medium text-destructive">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creando...
              </>
            ) : (
              "Crear Plan"
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
