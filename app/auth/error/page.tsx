import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'

export default function AuthErrorPage() {
  return (
    <AuthShell title="Something went wrong" description="We could not verify your link.">
      <p className="text-sm leading-relaxed text-muted-foreground">
        The link may have expired or already been used. Try logging in, or sign up again to get a
        new confirmation email.
      </p>
      <Link href="/auth/login" className="text-sm font-medium text-brand underline underline-offset-4">
        Back to log in
      </Link>
    </AuthShell>
  )
}
