import Link from "next/link"
import { MediaCarousel } from "./media-carousel"
import { LikeButton } from "./like-button"

interface PostCardProps {
  post: {
    id: string
    user_id: string
    caption: string | null
    created_at: string
    post_media: Array<{
      id: string
      media_type: string
      media_url: string
      duration: number | null
      order_index: number
    }>
    profiles: {
      id: string
      username: string
      display_name: string
      avatar_url: string | null
      is_verified: boolean
    }
    likes: Array<{ user_id: string }>
    comments: Array<{ count: number }>
  }
  currentUserId: string
}

export function PostCard({ post, currentUserId }: PostCardProps) {
  const isLiked = post.likes.some((like) => like.user_id === currentUserId)
  const likesCount = post.likes.length
  const commentsCount = post.comments.length

  return (
    <article className="bg-background hover:bg-muted/30 transition-colors">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Link href={`/profile/${post.profiles.username}`} className="flex items-center gap-3 flex-1 min-w-0 group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5 flex-shrink-0 group-hover:scale-105 transition-transform">
            <div className="w-full h-full rounded-full bg-background p-0.5">
              {post.profiles.avatar_url ? (
                <img
                  src={post.profiles.avatar_url || "/placeholder.svg"}
                  alt={post.profiles.display_name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">
                    {post.profiles.display_name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <p className="font-semibold truncate">{post.profiles.display_name}</p>
              {post.profiles.is_verified && (
                <svg className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.725 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <p className="text-xs text-muted-foreground">@{post.profiles.username}</p>
          </div>
        </Link>
      </div>

      {/* Media */}
      {post.post_media && post.post_media.length > 0 && <MediaCarousel media={post.post_media} />}

      {/* Actions */}
      <div className="px-4 py-3 space-y-2">
        <div className="flex items-center gap-4">
          <LikeButton postId={post.id} initialIsLiked={isLiked} initialLikesCount={likesCount} />
          <Link href={`/post/${post.id}`} className="flex items-center gap-1 hover:opacity-70 transition-opacity">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <span className="text-sm font-medium">{commentsCount}</span>
          </Link>
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="text-sm">
            <Link href={`/profile/${post.profiles.username}`} className="font-semibold hover:opacity-70">
              {post.profiles.username}
            </Link>{" "}
            {post.caption}
          </p>
        )}

        {/* View comments */}
        {commentsCount > 0 && (
          <Link href={`/post/${post.id}`} className="text-sm text-muted-foreground hover:opacity-70">
            Ver los {commentsCount} comentarios
          </Link>
        )}

        {/* Time */}
        <p className="text-xs text-muted-foreground">
          {new Date(post.created_at).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>
    </article>
  )
}
