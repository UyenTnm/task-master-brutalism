"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push("/protected")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground border-t-8 border-foreground">
      <div className="flex flex-col lg:flex-row h-screen">
        {/* Brutalist Left Panel */}
        <div className="hidden lg:flex lg:w-1/2 bg-foreground text-background flex-col justify-between p-12 border-r-4 border-background">
          <div>
            <h1 className="text-5xl font-black leading-tight mb-4">TASK</h1>
            <h2 className="text-5xl font-black leading-tight">MASTER</h2>
          </div>
          <p className="text-lg font-bold leading-relaxed max-w-md">
            MANAGE FREELANCER TEAMS. TRACK PROGRESS. KILL BLOCKER. SHIP WORK.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            <div className="border-4 border-foreground p-8">
              <h3 className="text-3xl font-black mb-8 tracking-tight">LOGIN</h3>

              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <Label className="text-sm font-bold tracking-wider uppercase">Email</Label>
                  <Input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-2 border-2 border-foreground font-mono text-base"
                  />
                </div>

                <div>
                  <Label className="text-sm font-bold tracking-wider uppercase">Password</Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-2 border-2 border-foreground font-mono text-base"
                  />
                </div>

                {error && (
                  <div className="border-2 border-destructive bg-destructive/10 p-3">
                    <p className="text-sm font-bold">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase text-base py-6"
                >
                  {isLoading ? "LOGGING IN..." : "LOGIN"}
                </Button>
              </form>

              <div className="mt-8 pt-8 border-t-2 border-foreground text-center">
                <p className="text-sm font-bold">
                  NO ACCOUNT?{" "}
                  <Link href="/auth/sign-up" className="underline underline-offset-2 hover:no-underline">
                    SIGN UP NOW
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
