"use client"

import Link from "next/link"
import { Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function NoAccounts({
  title = "No accounts connected yet",
  message = "Connect a social account and your followers, posts and views will show up here.",
  action = "Connect an account",
}: {
  title?: string
  message?: string
  action?: string
}) {
  return (
    <Card className="border-dashed border-2 bg-muted/30">
      <CardContent className="flex flex-col items-center justify-center py-14 text-center">
        <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
          <Link2 className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold mb-2">{title}</h2>
        <p className="text-muted-foreground max-w-sm mb-6">{message}</p>
        <Button asChild>
          <Link href="/dashboard/connections">{action}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
