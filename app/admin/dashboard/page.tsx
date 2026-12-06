"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "../../../lib/auth-provider"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { LogOut, Users, Lock, MessageSquare } from "lucide-react"

export default function AdminDashboardPage() {
    const { user, loading } = useAuth()
    const router = useRouter()
    const [stats, setStats] = useState({
        totalWaitlist: 0,
        totalHelp: 0,
    })

    useEffect(() => {
        if (!loading && !user) {
            router.push("/admin")
        }

        if (user) {
            fetchStats()
        }
    }, [user, loading, router])

    const fetchStats = async () => {
        try {
            const { firebaseDb } = await import("@/lib/firebase-client")
            const { collection, getDocs } = await import("firebase/firestore")
            const { getWaitlistSignups } = await import("@/lib/firebase/waitlist")

            if (firebaseDb) {
                // Fetch Waitlist Stats
                const waitlistEntries = await getWaitlistSignups()

                // Fetch Help Stats
                const helpSnapshot = await getDocs(collection(firebaseDb, "help_requests"))

                setStats({
                    totalWaitlist: waitlistEntries.length,
                    totalHelp: helpSnapshot.size,
                })
            }
        } catch (error) {
            console.error("Error fetching stats:", error)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-lg">Loading...</div>
            </div>
        )
    }

    if (!user) {
        return null
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between px-6">
                    <div className="flex items-center space-x-2">
                        <Lock className="h-6 w-6 text-primary" />
                        <span className="text-xl font-bold">Admin Portal</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-muted-foreground">{user.email}</span>
                        <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
                            <LogOut className="h-4 w-4 mr-2" />
                            Exit
                        </Button>
                    </div>
                </div>
            </header>

            <main className="container py-8 px-6">
                {/* Page Title */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground mt-2">Manage your waitlist and support requests</p>
                </div>

                {/* Stats */}
                <div className="grid gap-6 md:grid-cols-2 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Waitlist</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalWaitlist}</div>
                            <p className="text-xs text-muted-foreground">Total signups</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Help Requests</CardTitle>
                            <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalHelp}</div>
                            <p className="text-xs text-muted-foreground">User messages</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Links */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Waitlist</CardTitle>
                            <CardDescription>Early access signups</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Link href="/admin/waitlist">
                                <Button className="w-full justify-start" variant="outline">
                                    <Users className="mr-2 h-4 w-4" />
                                    View Waitlist
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Help & Support</CardTitle>
                            <CardDescription>User help requests</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Link href="/admin/help">
                                <Button className="w-full justify-start" variant="outline">
                                    <MessageSquare className="mr-2 h-4 w-4" />
                                    Manage Requests
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
