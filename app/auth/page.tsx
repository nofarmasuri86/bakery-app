'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { getBrowserClient } from '@/lib/supabase/browser'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'

const PLAYFAIR = 'var(--font-playfair, Georgia, serif)'

export default function AuthPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const { error } = await getBrowserClient().auth.signInWithPassword({
      email: form.get('email') as string,
      password: form.get('password') as string,
    })
    if (error) {
      toast.error('שגיאה בהתחברות — בדקי אימייל וסיסמה')
    } else {
      toast.success('ברוכה הבאה! 🎉')
      router.push('/')
      router.refresh()
    }
    setLoading(false)
  }

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const { error } = await getBrowserClient().auth.signUp({
      email: form.get('email') as string,
      password: form.get('password') as string,
      options: { data: { full_name: form.get('name') as string } },
    })
    if (error) {
      toast.error('שגיאה בהרשמה: ' + error.message)
    } else {
      toast.success('נרשמת בהצלחה! ברוכה הבאה 🎉')
      router.push('/')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-[#1a1714] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="text-6xl">🥐</span>
          <h1
            className="mt-4 text-4xl font-bold text-white"
            style={{ fontFamily: PLAYFAIR }}
          >
            לחם של אמא
          </h1>
          <p className="mt-2 text-neutral-400">כניסה לאזור האישי</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <Tabs defaultValue="login">
              <TabsList className="mb-6 w-full">
                <TabsTrigger value="login" className="flex-1">התחבר</TabsTrigger>
                <TabsTrigger value="signup" className="flex-1">הרשמה</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email">אימייל</Label>
                    <Input id="login-email" name="email" type="email" required placeholder="you@example.com" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="login-password">סיסמה</Label>
                    <Input id="login-password" name="password" type="password" required placeholder="••••••••" />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'מתחבר...' : 'התחבר'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-name">שם מלא</Label>
                    <Input id="signup-name" name="name" type="text" required placeholder="רונית כהן" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email">אימייל</Label>
                    <Input id="signup-email" name="email" type="email" required placeholder="you@example.com" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password">סיסמה</Label>
                    <Input id="signup-password" name="password" type="password" required placeholder="מינימום 6 תווים" minLength={6} />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'נרשם...' : 'הרשמה'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
