import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PostCard } from "@/components/post-card"
import { Card, CardContent } from "@/components/ui/card"
import { BottomNav } from "@/components/bottom-nav"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function FeedPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get current user's profile
  const { data: currentProfile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get posts from followed users and own posts
  const { data: posts } = await supabase
    .from("posts")
    .select(
      `
      *,
      post_media(*),
      profiles(id, username, display_name, avatar_url, is_verified),
      likes(user_id),
      comments(count)
    `,
    )
    .order("created_at", { ascending: false })
    .limit(50)

  // Filter posts to show only from followed users and own posts
  const { data: following } = await supabase.from("follows").select("following_id").eq("follower_id", user.id)

  const followingIds = following?.map((f) => f.following_id) || []
  const filteredPosts = posts?.filter((post) => followingIds.includes(post.user_id) || post.user_id === user.id)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-lg border-b shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Conecta
          </h1>
          <Link href="/notifications">
            <Button variant="ghost" size="icon" className="relative">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </Button>
          </Link>
        </div>
      </div>

      {/* Feed */}
      <div className="max-w-2xl mx-auto">
        {filteredPosts && filteredPosts.length > 0 ? (
          <div className="divide-y divide-border/50">
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={user.id} />
            ))}
          </div>
        ) : (
          <div className="px-4 py-12">
            <Card className="border-2 shadow-lg">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="font-bold text-lg mb-2">No hay publicaciones aún</h3>
                <p className="text-muted-foreground text-center mb-6 max-w-sm">
                  Sigue a otros usuarios para ver su contenido en tu feed
                </p>
                <Button asChild className="gradient-primary text-white">
                  <Link href="/discover">Descubrir usuarios</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <BottomNav currentPath="/feed" username={currentProfile?.username} />
    </div>
  )
}
