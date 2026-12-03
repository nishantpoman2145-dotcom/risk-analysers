import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { SignOutButton } from '@/components/sign-out-button'

export async function UserNav() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <nav aria-label="Account" className="flex items-center gap-2 text-sm">
        <Link
          href="/auth/login"
          className="rounded-lg px-3 py-2 font-medium text-foreground transition-colors hover:bg-white"
        >
          Log in
        </Link>
        <Link
          href="/auth/sign-up"
          className="rounded-lg bg-brand px-3 py-2 font-medium text-white transition-colors hover:bg-brand/90"
        >
          Sign up
        </Link>
      </nav>
    )
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <nav aria-label="Account" className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted-foreground sm:inline">
        {profile?.full_name || user.email}
      </span>
      <Link
        href="/history"
        className="rounded-lg px-3 py-2 font-medium text-foreground transition-colors hover:bg-white"
      >
        My scans
      </Link>
      <SignOutButton />
    </nav>
  )
}
