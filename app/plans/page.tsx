import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PlanCard } from "@/components/plan-card"
import { Plus, Calendar } from "lucide-react"

export default async function PlansPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get all plans
  const { data: plans } = await supabase
    .from("plans")
    .select(
      `
      *,
      creator:profiles!plans_creator_id_fkey(id, username, full_name, avatar_url, is_verified),
      plan_attendees(count)
    `,
    )
    .order("event_date", { ascending: true })

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-20">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Planes
            </h1>
            <p className="text-muted-foreground">Descubre eventos cerca de ti</p>
          </div>
          <Button
            asChild
            className="rounded-full h-12 px-6 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity shadow-lg"
          >
            <Link href="/plans/create">
              <Plus className="w-5 h-5 mr-2" />
              Crear
            </Link>
          </Button>
        </div>

        {/* Plans List */}
        <div className="space-y-4">
          {plans && plans.length > 0 ? (
            plans.map((plan) => <PlanCard key={plan.id} plan={plan} currentUserId={user.id} />)
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <Calendar className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">No hay planes todavía</h3>
              <p className="text-muted-foreground mb-6">Sé el primero en crear un plan y organizar algo increíble</p>
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
              >
                <Link href="/plans/create">
                  <Plus className="w-5 h-5 mr-2" />
                  Crear Plan
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
