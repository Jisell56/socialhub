import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MediaCarousel } from "@/components/media-carousel"
import { LikeButton } from "@/components/like-button"
import { CommentSection } from "@/components/comment-section"

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get post with media and profile
  const { data: post, error } = await supabase
    .from("posts")
    .select(
      `
      *,
      post_media(*),
      profiles(id, username, display_name, avatar_url, is_verified),
      likes(user_id)
    `,
    )
    .eq("id", id)
    .single()

  if (error || !post) {
    notFound()
  }

  // Get comments with replies
  const { data: comments } = await supabase
    .from("comments")
    .select(
      `
      *,
      profiles(id, username, display_name, avatar_url, is_verified)
    `,
    )
    .eq("post_id", id)
    .is("parent_comment_id", null)
    .order("created_at", { ascending: true })

  const isLiked = post.likes.some((like) => like.user_id === user.id)
  const likesCount = post.likes.length

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/feed">
            <Button variant="ghost" size="icon">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Publicación</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        {/* Post */}
        <article className="bg-background border-b">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3">
            <Link href={`/profile/${post.profiles.username}`} className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5 flex-shrink-0">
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
                        d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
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

            {/* Time */}
            <p className="text-xs text-muted-foreground">
              {new Date(post.created_at).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </article>

        {/* Comments Section */}
        <CommentSection postId={post.id} initialComments={comments || []} currentUserId={user.id} />
      </div>
    </div>
  )
}
