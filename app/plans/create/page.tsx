import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CreatePlanForm } from "@/components/create-plan-form"

export default async function CreatePlanPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-20">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Crear Plan
          </h1>
          <p className="text-muted-foreground">Organiza un evento y compártelo con tus amigos</p>
        </div>

        <CreatePlanForm userId={user.id} />
      </div>
    </div>
  )
}
