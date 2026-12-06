"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/lib/auth-provider"
import { changePassword } from "@/lib/firebase/auth"

const MESSAGES: Record<string, string> = {
  "auth/wrong-password": "Your current password is not correct.",
  "auth/invalid-credential": "Your current password is not correct.",
  "auth/weak-password": "Pick a stronger password with at least 8 characters.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
}

export function PasswordCard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [saving, setSaving] = useState(false)

  const usesPassword = user?.providerData?.some((p: any) => p.providerId === "password")

  if (user && !usesPassword) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            You sign in with Google, so there is no Chiyu password to change. Manage it in your Google account.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const fail = (description: string) => toast({ variant: "destructive", title: "Password not changed", description })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (next.length < 8) return fail("Your new password needs at least 8 characters.")
    if (next !== confirm) return fail("The two new passwords do not match.")
    setSaving(true)
    try {
      await changePassword(current, next)
      setCurrent("")
      setNext("")
      setConfirm("")
      toast({ title: "Password changed", description: "Use your new password next time you sign in." })
    } catch (error: any) {
      fail(MESSAGES[error?.code] || "Something went wrong. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const fields = [
    { id: "current-password", label: "Current password", value: current, set: setCurrent, auto: "current-password" },
    { id: "new-password", label: "New password", value: next, set: setNext, auto: "new-password" },
    { id: "confirm-password", label: "Type the new password again", value: confirm, set: setConfirm, auto: "new-password" },
  ]

  return (
    <Card>
      <form onSubmit={submit}>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Change your password</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((f) => (
            <div key={f.id} className="space-y-2">
              <Label htmlFor={f.id}>{f.label}</Label>
              <Input id={f.id} type="password" autoComplete={f.auto} required value={f.value} onChange={(e) => f.set(e.target.value)} />
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Change password"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
