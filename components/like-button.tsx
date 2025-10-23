"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface LikeButtonProps {
  postId: string
  initialIsLiked: boolean
  initialLikesCount: number
}

export function LikeButton({ postId, initialIsLiked, initialLikesCount }: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(initialIsLiked)
  const [likesCount, setLikesCount] = useState(initialLikesCount)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLike = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      if (isLiked) {
        // Unlike
        await supabase.from("likes").delete().eq("user_id", user.id).eq("post_id", postId)
        setLikesCount((prev) => prev - 1)
      } else {
        // Like
        await supabase.from("likes").insert({
          user_id: user.id,
          post_id: postId,
        })
        setLikesCount((prev) => prev + 1)
      }

      setIsLiked(!isLiked)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error toggling like:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleLike}
      disabled={isLoading}
      className="flex items-center gap-1 hover:opacity-70 transition-opacity"
    >
      <svg
        className={`w-6 h-6 ${isLiked ? "fill-red-500 text-red-500" : "fill-none"}`}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span className="text-sm font-medium">{likesCount}</span>
    </button>
  )
}
