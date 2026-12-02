  'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import type { ContactErrors, ContactField } from '@/lib/validation';
import { buttonClass } from './ui/Button';

export function JobApplicationForm({ jobId }: { jobId: string }) {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set('audience', 'candidate');
    data.set('jobId', jobId);
    setPending(true);
    setFailure('');
    setErrors({});
    try {
      const response = await fetch('/api/contact', { method: 'POST', body: data });
      if (response.ok) {
        setSent(true);
      } else {
        const result = await response.json() as { errors?: ContactErrors; message?: string };
        if (result.errors) {
          setErrors(result.errors);
          const first = Object.keys(result.errors)[0];
          if (first) requestAnimationFrame(() => form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus());
        } else {
          setFailure(result.message ?? 'We couldn’t submit your application. Please try again.');
        }
      }
    } catch {
      setFailure('We couldn’t submit your application. Please try again.');
    } finally {
      setPending(false);
    }
  }

  const invalid = (field: ContactField) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? 'application-error-' + field : undefined,
  });
  const error = (field: ContactField) => errors[field] && <span className="field-error" id={'application-error-' + field}>{errors[field]}</span>;

  if (sent) return <p className="form-success" role="status">Your application was sent to the recruitment team.</p>;
  return <form className="contact-form" onSubmit={submit} aria-labelledby="job-application-title">
    <h3 id="job-application-title">Apply for this job</h3>
    <fieldset className="contact-fields" disabled={pending}>
      <div className="form-grid">
        <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={100} required {...invalid('name')} />{error('name')}</label>
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required {...invalid('email')} />{error('email')}</label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={30} required {...invalid('phone')} />{error('phone')}</label>
        <label>CV (optional)<input name="cv" type="file" accept=".pdf,.doc,.docx" {...invalid('cv')} /><small>PDF, DOC or DOCX, up to 4 MB.</small>{error('cv')}</label>
      </div>
      <label>Tell us about your experience<textarea name="message" rows={4} minLength={10} maxLength={2000} required {...invalid('message')} />{error('message')}</label>
      <label className="honeypot" aria-hidden="true">Leave this field blank<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div>
        <label className="consent"><input name="consent" type="checkbox" required {...invalid('consent')} />I agree to be contacted about this application.</label>
        {error('consent')}<Link className="privacy-link" href="/privacy">Read the privacy policy</Link>
      </div>
      {failure && <div className="field-error" role="alert">{failure}</div>}
      <button className={buttonClass('brand')} type="submit" disabled={pending}>{pending ? 'Submitting…' : 'Submit application'}</button>
    </fieldset>
  </form>;
}
