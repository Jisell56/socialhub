import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SearchUsers } from "@/components/search-users"
import { BottomNav } from "@/components/bottom-nav"

export default async function DiscoverPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get current user's profile
  const { data: currentProfile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get all users except current user
  const { data: allUsers } = await supabase
    .from("profiles")
    .select("*")
    .neq("id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  // Get users that current user is following
  const { data: following } = await supabase.from("follows").select("following_id").eq("follower_id", user.id)

  const followingIds = following?.map((f) => f.following_id) || []

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-secondary/5 to-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-lg border-b shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
            Descubrir
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <SearchUsers allUsers={allUsers || []} followingIds={followingIds} currentUserId={user.id} />
      </div>

      <BottomNav currentPath="/discover" username={currentProfile?.username} />
    </div>
  )
}
