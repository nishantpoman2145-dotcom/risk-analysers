import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'

export default function SignUpSuccessPage() {
  return (
    <AuthShell title="Check your email" description="One last step to activate your account.">
      <p className="text-sm leading-relaxed text-muted-foreground">
        We sent you a confirmation link. Open it to activate your account, then log in to start
        saving your contract scans.
      </p>
      <Link href="/auth/login" className="text-sm font-medium text-brand underline underline-offset-4">
        Go to log in
      </Link>
    </AuthShell>
  )
}
