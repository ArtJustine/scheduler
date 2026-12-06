"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { resetPassword } from "@/lib/firebase/auth"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState("sending")
    try {
      await resetPassword(email.trim())
      setState("sent")
    } catch (error: any) {
      // Do not reveal whether an email has an account.
      setState(error?.code === "auth/user-not-found" ? "sent" : "error")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>We will email you a link to set a new one.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {state === "sent" ? (
            <p className="text-sm text-center">
              If an account exists for {email}, a reset link is on its way. Check your spam folder too.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {state === "error" && <p className="text-sm text-destructive">Could not send the email. Please try again.</p>}
              <Button type="submit" className="w-full" disabled={state === "sending"}>
                {state === "sending" ? "Sending..." : "Send reset link"}
              </Button>
            </form>
          )}
          <p className="text-center text-sm">
            <Link href="/login" className="text-primary hover:underline">
              Back to login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
