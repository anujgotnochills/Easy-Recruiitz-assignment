'use client';

import { LockKeyhole } from 'lucide-react';
import { useActionState } from 'react';
import { signIn } from '@/app/admin/actions';
import { LogoWordmark } from '@/components/ui/Logo';

export function AdminSignIn({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(signIn, {});
  return <main id="main-content" className="ra-login">
    <section className="ra-login-card" aria-labelledby="ra-login-title">
      <div className="ra-login-logo"><LogoWordmark priority /></div>
      <span className="ra-icon ra-blue"><LockKeyhole size={21} aria-hidden="true" /></span>
      <h1 id="ra-login-title">Recruitment workspace</h1>
      <p>{configured ? 'Enter your team password to sign in.' : 'Workspace access is awaiting configuration.'}</p>
      {configured && <form action={action} className="ra-form">
        <label>Team password<input autoComplete="current-password" type="password" name="password" required /></label>
        {state.error && <p role="alert" className="ra-error">{state.error}</p>}
        <button className="ra-button ra-primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
      </form>}
      <a className="ra-text-link" href="/">Visit Easy Recruitz</a>
    </section>
  </main>;
}
