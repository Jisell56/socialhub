"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ImageIcon, Music, X, Loader2 } from "lucide-react"

interface CreatePostFormProps {
  userId: string
}

export function CreatePostForm({ userId }: CreatePostFormProps) {
  const [caption, setCaption] = useState("")
  const [mediaFiles, setMediaFiles] = useState<File[]>([])
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])

    // Validate: max 7 files
    if (files.length + mediaFiles.length > 7) {
      setError("Máximo 7 archivos permitidos")
      return
    }

    // Validate audio duration (max 30 seconds)
    const audioFiles = files.filter((f) => f.type.startsWith("audio/"))
    if (audioFiles.length > 0) {
      audioFiles.forEach((file) => {
        const audio = new Audio()
        audio.src = URL.createObjectURL(file)
        audio.onloadedmetadata = () => {
          if (audio.duration > 30) {
            setError("Los audios deben durar máximo 30 segundos")
            return
          }
        }
      })
    }

    setMediaFiles([...mediaFiles, ...files])

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setMediaPreviews((prev) => [...prev, reader.result as string])
      }
      reader.readAsDataURL(file)
    })

    setError(null)
  }

  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index))
    setMediaPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!caption.trim() && mediaFiles.length === 0) {
      setError("Debes agregar texto o archivos multimedia")
      return
    }

    setIsLoading(true)
    setError(null)

    const supabase = createBrowserClient()

    try {
      // Create post
      const { data: post, error: postError } = await supabase
        .from("posts")
        .insert({
          user_id: userId,
          caption: caption.trim() || null,
        })
        .select()
        .single()

      if (postError) throw postError

      // Upload media files
      if (mediaFiles.length > 0) {
        for (let i = 0; i < mediaFiles.length; i++) {
          const file = mediaFiles[i]
          const fileExt = file.name.split(".").pop()
          const fileName = `${userId}/${post.id}/${Date.now()}-${i}.${fileExt}`
          const bucket = file.type.startsWith("audio/") ? "audio" : "photos"

          const { error: uploadError } = await supabase.storage.from(bucket).upload(fileName, file)

          if (uploadError) throw uploadError

          const {
            data: { publicUrl },
          } = supabase.storage.from(bucket).getPublicUrl(fileName)

          // Get audio duration if it's an audio file
          let duration = null
          if (file.type.startsWith("audio/")) {
            const audio = new Audio()
            audio.src = URL.createObjectURL(file)
            await new Promise((resolve) => {
              audio.onloadedmetadata = () => {
                duration = Math.round(audio.duration)
                resolve(null)
              }
            })
          }

          // Create post_media entry
          await supabase.from("post_media").insert({
            post_id: post.id,
            media_type: file.type.startsWith("audio/") ? "audio" : "photo",
            media_url: publicUrl,
            duration,
            order_index: i,
          })
        }
      }

      router.push("/feed")
      router.refresh()
    } catch (error: unknown) {
      console.error("[v0] Error creating post:", error)
      setError(error instanceof Error ? error.message : "Error al crear la publicación")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card className="border-2 border-border/50 shadow-lg">
        <CardContent className="pt-6 space-y-6">
          {/* Caption */}
          <div className="space-y-2">
            <Textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="¿Qué estás pensando?"
              rows={4}
              className="resize-none text-base border-2 focus:border-primary transition-colors"
            />
          </div>

          {/* Media Upload */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <input
                id="photos"
                type="file"
                accept="image/*"
                multiple
                onChange={handleMediaChange}
                className="hidden"
                disabled={mediaFiles.length >= 7}
              />
              <Button
                type="button"
                variant="outline"
                size="lg"
                asChild
                disabled={mediaFiles.length >= 7}
                className="flex-1 h-12 border-2 hover:border-primary hover:bg-primary/5 transition-all"
              >
                <label htmlFor="photos" className="cursor-pointer">
                  <ImageIcon className="w-5 h-5 mr-2" />
                  Fotos
                </label>
              </Button>

              <input
                id="audio"
                type="file"
                accept="audio/*"
                onChange={handleMediaChange}
                className="hidden"
                disabled={mediaFiles.length >= 7}
              />
              <Button
                type="button"
                variant="outline"
                size="lg"
                asChild
                disabled={mediaFiles.length >= 7}
                className="flex-1 h-12 border-2 hover:border-secondary hover:bg-secondary/5 transition-all"
              >
                <label htmlFor="audio" className="cursor-pointer">
                  <Music className="w-5 h-5 mr-2" />
                  Audio
                </label>
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Máximo 7 archivos • Audios de máximo 30 segundos
            </p>

            {/* Media Previews */}
            {mediaPreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {mediaPreviews.map((preview, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-xl overflow-hidden bg-muted border-2 border-border"
                  >
                    {mediaFiles[index].type.startsWith("audio/") ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                        <Music className="w-10 h-10 text-primary mb-2" />
                        <span className="text-xs font-medium text-primary">Audio</span>
                      </div>
                    ) : (
                      <img
                        src={preview || "/placeholder.svg"}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white rounded-full p-1.5 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
                Publicando...
              </>
            ) : (
              "Publicar"
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
