'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AuthShell, Field } from '@/components/auth/auth-shell'
import { createClient } from '@/lib/supabase/client'

function signUpErrorMessage(error: unknown): string {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }
  if (code === 'weak_password') return 'Please choose a stronger password (at least 6 characters).'
  if (code === 'email_address_invalid') {
    return 'Please use a real email address. Example and test domains are not supported.'
  }
  if (code === 'email_address_not_authorized') {
    return 'We cannot send a confirmation email to that address. Please use a different one.'
  }
  if (code === 'validation_failed') return 'Please check the details you entered.'
  if (code === 'over_email_send_rate_limit' || status === 429) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  return 'Unable to complete sign-up. Please try again.'
}

export default function SignUpPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    fullName: '',
    occupation: '',
    email: '',
    password: '',
    repeatPassword: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (form.password !== form.repeatPassword) {
      setError('Passwords do not match.')
      return
    }
    setIsLoading(true)
    const { error } = await createClient().auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: {
          full_name: form.fullName.trim().slice(0, 100),
          occupation: form.occupation.trim().slice(0, 100),
        },
      },
    })
    if (error) {
      setError(signUpErrorMessage(error))
      setIsLoading(false)
      return
    }
    router.push('/auth/sign-up-success')
  }

  return (
    <AuthShell title="Create your account" description="Save every contract scan and revisit it anytime.">
      <form onSubmit={handleSignUp} className="flex flex-col gap-4">
        <Field
          id="fullName"
          label="Full name"
          autoComplete="name"
          required
          maxLength={100}
          value={form.fullName}
          onChange={update('fullName')}
        />
        <Field
          id="occupation"
          label="Occupation (optional)"
          placeholder="e.g. Freelance designer"
          maxLength={100}
          value={form.occupation}
          onChange={update('occupation')}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={update('email')}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={form.password}
          onChange={update('password')}
        />
        <Field
          id="repeatPassword"
          label="Repeat password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={form.repeatPassword}
          onChange={update('repeatPassword')}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={isLoading} className="h-10 bg-brand text-white hover:bg-brand/90">
          {isLoading ? 'Creating account...' : 'Sign up'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/auth/login" className="font-medium text-brand underline underline-offset-4">
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
