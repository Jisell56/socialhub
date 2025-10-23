import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { ProfileHeader } from "@/components/profile-header"

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get profile data
  const { data: profile, error } = await supabase.from("profiles").select("*").eq("username", username).single()

  if (error || !profile) {
    notFound()
  }

  // Get follower/following counts
  const { count: followersCount } = await supabase
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("following_id", profile.id)

  const { count: followingCount } = await supabase
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("follower_id", profile.id)

  // Get posts count
  const { count: postsCount } = await supabase
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", profile.id)

  // Check if current user follows this profile
  const { data: followData } = await supabase
    .from("follows")
    .select("*")
    .eq("follower_id", user.id)
    .eq("following_id", profile.id)
    .single()

  const isFollowing = !!followData
  const isOwnProfile = user.id === profile.id

  // Get user's posts
  const { data: posts } = await supabase
    .from("posts")
    .select(
      `
      *,
      post_media(*),
      profiles(username, display_name, avatar_url, is_verified)
    `,
    )
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background pb-20">
      <ProfileHeader
        profile={profile}
        postsCount={postsCount || 0}
        followersCount={followersCount || 0}
        followingCount={followingCount || 0}
        isOwnProfile={isOwnProfile}
        isFollowing={isFollowing}
      />

      <div className="max-w-2xl mx-auto px-4 mt-6">
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="w-full grid grid-cols-2 bg-muted/50">
            <TabsTrigger
              value="posts"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-secondary data-[state=active]:text-white"
            >
              Publicaciones
            </TabsTrigger>
            <TabsTrigger
              value="about"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-secondary data-[state=active]:text-white"
            >
              Acerca de
            </TabsTrigger>
          </TabsList>
          <TabsContent value="posts" className="mt-6 space-y-4">
            {posts && posts.length > 0 ? (
              <div className="grid grid-cols-3 gap-1">
                {posts.map((post) => {
                  const firstMedia = post.post_media?.[0]
                  return (
                    <Link
                      key={post.id}
                      href={`/post/${post.id}`}
                      className="aspect-square bg-muted rounded-lg overflow-hidden relative group"
                    >
                      {firstMedia?.media_type === "photo" ? (
                        <img
                          src={firstMedia.media_url || "/placeholder.svg"}
                          alt="Post"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                          <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                            />
                          </svg>
                        </div>
                      )}
                      {post.post_media && post.post_media.length > 1 && (
                        <div className="absolute top-2 right-2">
                          <svg className="w-5 h-5 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                            <path
                              fillRule="evenodd"
                              d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </Link>
                  )
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <svg
                    className="w-16 h-16 text-muted-foreground mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-muted-foreground">No hay publicaciones aún</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="about" className="mt-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                {profile.bio && (
                  <div>
                    <h3 className="font-semibold mb-2">Biografía</h3>
                    <p className="text-muted-foreground">{profile.bio}</p>
                  </div>
                )}
                {profile.relationship_status && (
                  <div>
                    <h3 className="font-semibold mb-2">Estado</h3>
                    <p className="text-muted-foreground">{profile.relationship_status}</p>
                  </div>
                )}
                {profile.location && (
                  <div>
                    <h3 className="font-semibold mb-2">Ubicación</h3>
                    <p className="text-muted-foreground">{profile.location}</p>
                  </div>
                )}
                {profile.interests && profile.interests.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Intereses</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.interests.map((interest, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
