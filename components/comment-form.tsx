"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface CommentFormProps {
  postId: string
  parentCommentId?: string
  onCommentAdded?: (comment: any) => void
}

export function CommentForm({ postId, parentCommentId, onCommentAdded }: CommentFormProps) {
  const [content, setContent] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setIsLoading(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data: comment, error } = await supabase
        .from("comments")
        .insert({
          post_id: postId,
          user_id: user.id,
          parent_comment_id: parentCommentId || null,
          content: content.trim(),
        })
        .select(
          `
          *,
          profiles(id, username, display_name, avatar_url, is_verified)
        `,
        )
        .single()

      if (error) throw error

      setContent("")
      if (onCommentAdded && comment) {
        onCommentAdded(comment)
      }
      router.refresh()
    } catch (error) {
      console.error("[v0] Error adding comment:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={parentCommentId ? "Escribe una respuesta..." : "Agrega un comentario..."}
        disabled={isLoading}
        className="flex-1"
      />
      <Button type="submit" disabled={isLoading || !content.trim()} size="sm">
        {isLoading ? "..." : "Enviar"}
      </Button>
    </form>
  )
}
