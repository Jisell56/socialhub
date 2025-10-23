import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { MessageRequestActions } from "@/components/message-request-actions"

export default async function MessageRequestPage({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get message request
  const { data: request, error } = await supabase
    .from("message_requests")
    .select(
      `
      *,
      sender:profiles!message_requests_sender_id_fkey(id, username, display_name, avatar_url, bio, is_verified)
    `,
    )
    .eq("id", requestId)
    .eq("receiver_id", user.id)
    .single()

  if (error || !request) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/messages">
            <Button variant="ghost" size="icon">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Solicitud de mensaje</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <Card>
          <CardContent className="pt-6 space-y-6">
            {/* Profile */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5">
                <div className="w-full h-full rounded-full bg-background p-1">
                  {request.sender.avatar_url ? (
                    <img
                      src={request.sender.avatar_url || "/placeholder.svg"}
                      alt={request.sender.display_name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <span className="text-3xl font-bold text-primary">
                        {request.sender.display_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center gap-1 mb-1">
                  <h2 className="text-xl font-bold">{request.sender.display_name}</h2>
                  {request.sender.is_verified && (
                    <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <p className="text-muted-foreground">@{request.sender.username}</p>
                {request.sender.bio && <p className="text-sm text-muted-foreground mt-2">{request.sender.bio}</p>}
              </div>

              <p className="text-sm text-muted-foreground">
                {request.sender.display_name} quiere enviarte un mensaje. ¿Aceptas la solicitud?
              </p>
            </div>

            {/* Actions */}
            <MessageRequestActions requestId={request.id} senderId={request.sender_id} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
