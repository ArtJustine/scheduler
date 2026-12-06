"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { addDoc, collection } from "firebase/firestore"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/lib/auth-provider"
import { firebaseDb } from "@/lib/firebase-client"

const STEPS = [
  { title: "1. Connect an account", text: "Pick a platform and sign in to it.", href: "/dashboard/connections", action: "Open Connections" },
  { title: "2. Create a post", text: "Write it, add media and choose a time.", href: "/dashboard/create", action: "Create a post" },
  { title: "3. Check your calendar", text: "See what is coming up and make changes.", href: "/dashboard/calendar", action: "Open Calendar" },
]

const FAQ = [
  { q: "How do I connect a social account?", a: "Open Connections in the menu and choose the platform. You will sign in on that platform and come back to Chiyu." },
  { q: "Can I post to more than one platform at once?", a: "Yes. On the Create Post page, select each connected account you want to use." },
  { q: "Can I edit a scheduled post?", a: "Yes. Open it from the Calendar any time before it publishes." },
  { q: "How fresh are my numbers?", a: "They refresh when you open the dashboard, at most every 15 minutes. Use Refresh on the Analytics page to update right away." },
  { q: "Why do I see a dash instead of a number?", a: "That platform does not share the number with Chiyu, or the last update did not work." },
  { q: "What does Reconnect needed mean?", a: "The platform's sign-in for Chiyu expired. Open Connections and connect that account again." },
]

export default function HelpPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !firebaseDb) return
    setSending(true)
    try {
      await addDoc(collection(firebaseDb, "help_requests"), {
        userId: user.uid,
        email: user.email,
        subject: subject.trim(),
        message: message.trim(),
        status: "open",
        createdAt: new Date().toISOString(),
      })
      setSubject("")
      setMessage("")
      toast({ title: "Message sent", description: "Thanks. We saved your request." })
    } catch (error) {
      console.error("Help request failed:", error)
      toast({ variant: "destructive", title: "Not sent", description: "Please try again." })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Help</h1>
        <p className="text-muted-foreground">Get set up in three steps</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map((s) => (
          <Card key={s.title}>
            <CardHeader>
              <CardTitle className="text-base">{s.title}</CardTitle>
              <CardDescription>{s.text}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <Link href={s.href}>{s.action}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Common questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <form onSubmit={submit}>
          <CardHeader>
            <CardTitle>Contact support</CardTitle>
            <CardDescription>Tell us what is not working</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" required maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" required rows={5} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <Button type="submit" disabled={sending}>
              {sending ? "Sending..." : "Send message"}
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
