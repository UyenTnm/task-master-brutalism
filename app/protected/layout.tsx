import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data } = await supabase.auth.getUser()
  if (!data?.user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b-4 border-foreground bg-background">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex gap-4">
            <Link href="/protected">
              <Button variant="ghost" className="font-black uppercase text-sm">
                Dashboard
              </Button>
            </Link>
            <Link href="/protected/admin">
              <Button variant="ghost" className="font-black uppercase text-sm">
                Admin
              </Button>
            </Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  )
}
