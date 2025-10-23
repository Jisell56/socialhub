import { Button } from "@/components/ui/button"
import Link from "next/link"
import { FollowButton } from "./follow-button"

interface ProfileHeaderProps {
  profile: {
    id: string
    username: string
    display_name: string
    avatar_url: string | null
    bio: string | null
    is_verified: boolean
  }
  postsCount: number
  followersCount: number
  followingCount: number
  isOwnProfile: boolean
  isFollowing: boolean
}

export function ProfileHeader({
  profile,
  postsCount,
  followersCount,
  followingCount,
  isOwnProfile,
  isFollowing,
}: ProfileHeaderProps) {
  return (
    <div className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 border-b">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5">
              <div className="w-full h-full rounded-full bg-background p-1">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url || "/placeholder.svg"}
                    alt={profile.display_name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {profile.display_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-bold truncate">{profile.display_name}</h1>
              {profile.is_verified && (
                <svg className="w-5 h-5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-3">@{profile.username}</p>

            {/* Stats */}
            <div className="flex gap-4 mb-4">
              <div className="text-center">
                <div className="font-bold">{postsCount}</div>
                <div className="text-xs text-muted-foreground">Posts</div>
              </div>
              <Link href={`/profile/${profile.username}/followers`} className="text-center hover:opacity-80">
                <div className="font-bold">{followersCount}</div>
                <div className="text-xs text-muted-foreground">Seguidores</div>
              </Link>
              <Link href={`/profile/${profile.username}/following`} className="text-center hover:opacity-80">
                <div className="font-bold">{followingCount}</div>
                <div className="text-xs text-muted-foreground">Seguidos</div>
              </Link>
            </div>

            {/* Actions */}
            {isOwnProfile ? (
              <Button asChild variant="outline" size="sm" className="w-full bg-transparent">
                <Link href="/profile/edit">Editar perfil</Link>
              </Button>
            ) : (
              <div className="flex gap-2">
                <FollowButton profileId={profile.id} initialIsFollowing={isFollowing} />
                <Button asChild variant="outline" size="sm" className="bg-transparent">
                  <Link href={`/messages/${profile.id}`}>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                    Mensaje
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Bio */}
        {profile.bio && <p className="mt-4 text-sm">{profile.bio}</p>}
      </div>
    </div>
  )
}
