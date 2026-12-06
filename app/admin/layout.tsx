"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { doc, getDoc } from "firebase/firestore"
import { AuthProvider, useAuth } from "@/lib/auth-provider"
import { firebaseDb } from "@/lib/firebase-client"

function AdminGate({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth()
    const pathname = usePathname()
    const [allowed, setAllowed] = useState<boolean | null>(null)

    useEffect(() => {
        setAllowed(null)
        if (!user || !firebaseDb) return
        getDoc(doc(firebaseDb, "admins", user.uid))
            .then((snap) => setAllowed(snap.exists()))
            .catch(() => setAllowed(false))
    }, [user])

    // The login screen and signed-out redirects are handled by the pages themselves
    if (pathname === "/admin" || (!loading && !user)) return <>{children}</>

    if (loading || allowed === null) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
        )
    }

    if (!allowed) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-3 px-6 text-center">
                <h1 className="text-2xl font-bold">Admins only</h1>
                <p className="text-muted-foreground">This account doesn't have admin access.</p>
                <Link href="/dashboard" className="text-primary underline">Back to dashboard</Link>
            </div>
        )
    }

    return <>{children}</>
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <AdminGate>{children}</AdminGate>
        </AuthProvider>
    )
}
