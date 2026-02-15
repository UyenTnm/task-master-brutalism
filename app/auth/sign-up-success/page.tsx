"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-background text-foreground border-t-8 border-foreground flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="border-4 border-foreground p-12 text-center space-y-6">
          <h1 className="text-4xl font-black">CHECK EMAIL</h1>
          <p className="font-mono text-base leading-relaxed">
            Confirmation email sent. Verify your email to activate your account and start building your team.
          </p>
          <Link href="/auth/login" className="inline-block w-full">
            <Button className="w-full border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase py-6">
              BACK TO LOGIN
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
