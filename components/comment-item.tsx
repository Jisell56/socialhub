"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "./ui/button"
import { CommentForm } from "./comment-form"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Comment {
  id: string
  user_id: string
  post_id: string
  parent_comment_id: string | null
  content: string
  created_at: string
  updated_at: string
  profiles: {
    id: string
    username: string
    display_name: string
    avatar_url: string | null
    is_verified: boolean
  }
}

interface CommentItemProps {
  comment: Comment
  postId: string
  currentUserId: string
  isReply?: boolean
}

export function CommentItem({ comment, postId, currentUserId, isReply = false }: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [replies, setReplies] = useState<Comment[]>([])
  const [showReplies, setShowReplies] = useState(false)
  const [isLoadingReplies, setIsLoadingReplies] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const loadReplies = async () => {
    if (replies.length > 0) {
      setShowReplies(!showReplies)
      return
    }

    setIsLoadingReplies(true)
    const supabase = createClient()

    try {
      const { data } = await supabase
        .from("comments")
        .select(
          `
          *,
          profiles(id, username, display_name, avatar_url, is_verified)
        `,
        )
        .eq("parent_comment_id", comment.id)
        .order("created_at", { ascending: true })

      if (data) {
        setReplies(data as Comment[])
        setShowReplies(true)
      }
    } catch (error) {
      console.error("[v0] Error loading replies:", error)
    } finally {
      setIsLoadingReplies(false)
    }
  }

  const handleReplyAdded = (newReply: Comment) => {
    setReplies([...replies, newReply])
    setShowReplyForm(false)
    setShowReplies(true)
  }

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de que quieres eliminar este comentario?")) return

    setIsDeleting(true)
    const supabase = createClient()

    try {
      await supabase.from("comments").delete().eq("id", comment.id)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error deleting comment:", error)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className={`${isReply ? "ml-12" : ""}`}>
      <div className="px-4 py-3">
        <div className="flex gap-3">
          <Link href={`/profile/${comment.profiles.username}`} className="flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5">
              <div className="w-full h-full rounded-full bg-background p-0.5">
                {comment.profiles.avatar_url ? (
                  <img
                    src={comment.profiles.avatar_url || "/placeholder.svg"}
                    alt={comment.profiles.display_name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">
                      {comment.profiles.display_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 mb-1">
              <Link href={`/profile/${comment.profiles.username}`} className="font-semibold text-sm hover:opacity-70">
                {comment.profiles.display_name}
              </Link>
              {comment.profiles.is_verified && (
                <svg className="w-3.5 h-3.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              <span className="text-xs text-muted-foreground">
                {new Date(comment.created_at).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>

            <p className="text-sm mb-2">{comment.content}</p>

            <div className="flex items-center gap-4">
              {!isReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReplyForm(!showReplyForm)}
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                >
                  Responder
                </Button>
              )}

              {!isReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadReplies}
                  disabled={isLoadingReplies}
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                >
                  {isLoadingReplies ? "Cargando..." : showReplies ? "Ocultar respuestas" : "Ver respuestas"}
                </Button>
              )}

              {comment.user_id === currentUserId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="h-auto p-0 text-xs text-destructive hover:text-destructive/80"
                >
                  {isDeleting ? "Eliminando..." : "Eliminar"}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Reply Form */}
        {showReplyForm && (
          <div className="mt-3 ml-11">
            <CommentForm postId={postId} parentCommentId={comment.id} onCommentAdded={handleReplyAdded} />
          </div>
        )}
      </div>

      {/* Replies */}
      {showReplies && replies.length > 0 && (
        <div className="border-l-2 border-muted ml-8">
          {replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} postId={postId} currentUserId={currentUserId} isReply />
          ))}
        </div>
      )}
    </div>
  )
}
