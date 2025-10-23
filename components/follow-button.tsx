"use client"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface FollowButtonProps {
  profileId: string
  initialIsFollowing: boolean
}

export function FollowButton({ profileId, initialIsFollowing }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleFollow = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      if (isFollowing) {
        // Unfollow
        await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", profileId)
      } else {
        // Follow
        await supabase.from("follows").insert({
          follower_id: user.id,
          following_id: profileId,
        })
      }

      setIsFollowing(!isFollowing)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error toggling follow:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleFollow}
      disabled={isLoading}
      size="sm"
      variant={isFollowing ? "outline" : "default"}
      className="w-full"
    >
      {isLoading ? "Cargando..." : isFollowing ? "Siguiendo" : "Seguir"}
    </Button>
  )
}
