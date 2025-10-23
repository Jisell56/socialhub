import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BottomNav } from "@/components/bottom-nav"

export default async function MessagesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get current user's profile
  const { data: currentProfile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get message requests
  const { data: requests } = await supabase
    .from("message_requests")
    .select(
      `
      *,
      sender:profiles!message_requests_sender_id_fkey(id, username, display_name, avatar_url, is_verified)
    `,
    )
    .eq("receiver_id", user.id)
    .eq("status", "pending")
    .order("created_at", { ascending: false })

  // Get accepted conversations
  const { data: acceptedRequests } = await supabase
    .from("message_requests")
    .select("sender_id, receiver_id")
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .eq("status", "accepted")

  // Get unique user IDs from accepted conversations
  const conversationUserIds = new Set<string>()
  acceptedRequests?.forEach((req) => {
    if (req.sender_id !== user.id) conversationUserIds.add(req.sender_id)
    if (req.receiver_id !== user.id) conversationUserIds.add(req.receiver_id)
  })

  // Get last message for each conversation
  const conversations = await Promise.all(
    Array.from(conversationUserIds).map(async (userId) => {
      const { data: lastMessage } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`,
        )
        .order("created_at", { ascending: false })
        .limit(1)
        .single()

      const { data: profile } = await supabase.from("profiles").select("*").eq("id", userId).single()

      const { count: unreadCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("sender_id", userId)
        .eq("receiver_id", user.id)
        .eq("is_read", false)

      return {
        userId,
        profile,
        lastMessage,
        unreadCount: unreadCount || 0,
      }
    }),
  )

  // Sort by last message time
  conversations.sort((a, b) => {
    const timeA = a.lastMessage ? new Date(a.lastMessage.created_at).getTime() : 0
    const timeB = b.lastMessage ? new Date(b.lastMessage.created_at).getTime() : 0
    return timeB - timeA
  })

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-accent/5 to-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-lg border-b shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
            Mensajes
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <Tabs defaultValue="chats" className="w-full">
          <div className="px-4 pt-4">
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="chats">
                Chats
                {conversations.filter((c) => c.unreadCount > 0).length > 0 && (
                  <span className="ml-2 bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5">
                    {conversations.filter((c) => c.unreadCount > 0).length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="requests">
                Solicitudes
                {requests && requests.length > 0 && (
                  <span className="ml-2 bg-secondary text-secondary-foreground text-xs rounded-full px-2 py-0.5">
                    {requests.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="chats" className="mt-4">
            {conversations.length > 0 ? (
              <div className="divide-y">
                {conversations.map((conversation) => (
                  <Link
                    key={conversation.userId}
                    href={`/messages/${conversation.userId}`}
                    className="block hover:bg-muted/50 transition-colors"
                  >
                    <div className="px-4 py-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5 flex-shrink-0">
                        <div className="w-full h-full rounded-full bg-background p-0.5">
                          {conversation.profile?.avatar_url ? (
                            <img
                              src={conversation.profile.avatar_url || "/placeholder.svg"}
                              alt={conversation.profile.display_name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                              <span className="text-lg font-bold text-primary">
                                {conversation.profile?.display_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-1">
                          <p className="font-semibold truncate">{conversation.profile?.display_name}</p>
                          {conversation.profile?.is_verified && (
                            <svg className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </div>
                        <p
                          className={`text-sm truncate ${conversation.unreadCount > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                        >
                          {conversation.lastMessage?.content || "Sin mensajes"}
                        </p>
                      </div>

                      {conversation.unreadCount > 0 && (
                        <div className="flex-shrink-0 bg-primary text-primary-foreground text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
                          {conversation.unreadCount}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="mx-4">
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
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <p className="text-muted-foreground">No tienes conversaciones aún</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="requests" className="mt-4">
            {requests && requests.length > 0 ? (
              <div className="divide-y">
                {requests.map((request) => (
                  <Link
                    key={request.id}
                    href={`/messages/requests/${request.id}`}
                    className="block hover:bg-muted/50 transition-colors"
                  >
                    <div className="px-4 py-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5 flex-shrink-0">
                        <div className="w-full h-full rounded-full bg-background p-0.5">
                          {request.sender.avatar_url ? (
                            <img
                              src={request.sender.avatar_url || "/placeholder.svg"}
                              alt={request.sender.display_name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                              <span className="text-lg font-bold text-primary">
                                {request.sender.display_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-1">
                          <p className="font-semibold truncate">{request.sender.display_name}</p>
                          {request.sender.is_verified && (
                            <svg className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">Quiere enviarte un mensaje</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="mx-4">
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
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <p className="text-muted-foreground">No tienes solicitudes pendientes</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <BottomNav currentPath="/messages" username={currentProfile?.username} />
    </div>
  )
}
