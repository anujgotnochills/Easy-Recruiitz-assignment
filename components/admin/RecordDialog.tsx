'use client';

import { Download, Mail, X } from 'lucide-react';
import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { submitApplicant, submitApplicantStage, submitEnquiryStatus, submitJob } from '@/app/admin/actions';
import { jobFilters } from '@/data/jobs';
import { applicantStages, employmentTypes, formatRecruitmentDate, jobStatuses, type ActionReply, type Applicant, type Enquiry, type JobPost, type RecruitmentSnapshot } from '@/lib/recruitment';

export type WorkspaceDialog = { kind: 'job'; id?: string } | { kind: 'applicant' | 'enquiry'; id: string } | { kind: 'add-applicant' };
type RecordAction = (state: ActionReply, data: FormData) => Promise<ActionReply>;

function RecordForm({ action, children, onSaved, className }: { action: RecordAction; children: (pending: boolean) => ReactNode; onSaved?: (message: string) => void; className?: string }) {
  const [state, dispatch, pending] = useActionState(action, {});
  useEffect(() => {
    if (state.success) onSaved?.(state.success);
  }, [state, onSaved]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  return <form className={'ra-form ' + (className ?? '')} onSubmit={submit}>
    {children(pending)}
    {state.error && <p role="alert" className="ra-error">{state.error}</p>}
    {!onSaved && state.success && <p role="status" className="ra-inline-success">{state.success}</p>}
  </form>;
}

function JobForm({ job, close }: { job?: JobPost; close: (message?: string) => void }) {
  return <RecordForm action={submitJob} onSaved={close}>{pending => <>
    <input type="hidden" name="id" value={job?.id ?? ''} />
    <label>Job title<input name="title" placeholder="e.g. Senior Product Designer" defaultValue={job?.title} minLength={2} maxLength={150} required /></label>
    <div className="ra-form-grid">
      <label>Category<select name="category" defaultValue={job?.category ?? ''} required><option value="" disabled>Choose a category</option>
        {jobFilters.filter(category => category !== 'All').map(category => <option key={category}>{category}</option>)}</select></label>
      <label>Employment type<select name="employmentType" defaultValue={job?.employmentType ?? 'Full-time'}>{employmentTypes.map(type => <option key={type}>{type}</option>)}</select></label>
    </div>
    <label>Location<input name="location" placeholder="e.g. Bengaluru or Remote" defaultValue={job?.location} minLength={2} maxLength={100} required /></label>
    <label>Job description<textarea name="description" rows={5} placeholder="Describe the role, responsibilities and requirements." defaultValue={job?.description} minLength={10} maxLength={5000} required /></label>
    <label>Status<select name="status" defaultValue={job?.status ?? 'Published'}>{jobStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
    <div className="ra-dialog-actions">
      <button className="ra-button ra-outline" type="button" onClick={() => close()}>Cancel</button>
      <button className="ra-button ra-primary" disabled={pending}>{pending ? 'Saving…' : (job ? 'Save changes' : 'Save job')}</button>
    </div>
  </>}</RecordForm>;
}

function AddApplicantForm({ jobs, close }: { jobs: JobPost[]; close: (message?: string) => void }) {
  return <RecordForm action={submitApplicant} onSaved={close}>{pending => <>
    <label>Job role<select name="jobId" defaultValue="" required><option value="" disabled>Choose a role</option>{jobs.map(job => <option key={job.id} value={job.id}>{job.title}</option>)}</select></label>
    <label>Full name<input name="name" minLength={2} maxLength={100} required /></label>
    <div className="ra-form-grid">
      <label>Email address<input name="email" type="email" maxLength={254} required /></label>
      <label>Phone number (optional)<input name="phone" type="tel" maxLength={30} /></label>
    </div>
    <label>Notes (optional)<textarea name="message" rows={4} maxLength={2000} /></label>
    <div className="ra-dialog-actions">
      <button className="ra-button ra-outline" type="button" onClick={() => close()}>Cancel</button>
      <button className="ra-button ra-primary" disabled={pending}>{pending ? 'Adding…' : 'Add applicant'}</button>
    </div>
  </>}</RecordForm>;
}

function RecordContact({ person, kind }: { person: Applicant | Enquiry; kind: 'applicants' | 'enquiries' }) {
  return <>
    <dl className="ra-record-details">
      <div><dt>Email</dt><dd><a href={'mailto:' + person.email}>{person.email}</a></dd></div>
      {person.phone && <div><dt>Phone</dt><dd>{person.phone}</dd></div>}
      <div><dt>{kind === 'applicants' ? 'Applied' : 'Received'}</dt><dd>{formatRecruitmentDate(person.createdAt)}</dd></div>
    </dl>
    {person.message && <p className="ra-record-message">{person.message}</p>}
    {person.cvName && <a className="ra-button ra-outline ra-cv" href={`/admin/files/${kind}/${person.id}`}><Download size={17} aria-hidden="true" />Download CV</a>}
  </>;
}

export function RecordDialog({ entry, snapshot, close }: { entry: WorkspaceDialog; snapshot: RecruitmentSnapshot; close: (message?: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const opener = document.activeElement;
    dialog.current?.showModal();
    return () => { if (opener instanceof HTMLElement) opener.focus(); };
  }, []);

  const job = entry.kind === 'job' ? snapshot.jobs.find(item => item.id === entry.id) : undefined;
  const enquiry = entry.kind === 'enquiry' ? snapshot.enquiries.find(item => item.id === entry.id) : undefined;
  const applicant = entry.kind === 'applicant' ? snapshot.applicants.find(item => item.id === entry.id) : undefined;
  const title = job ? 'Edit job' : applicant?.name ?? enquiry?.name ?? (entry.kind === 'add-applicant' ? 'Add applicant' : 'Post a job');
  const subtitle = applicant?.jobTitle ?? (enquiry ? (enquiry.company || 'Candidate enquiry') : undefined);

  return <dialog className="ra-dialog" ref={dialog} aria-labelledby="ra-dialog-title" onClose={() => close()}>
    <div className="ra-dialog-inner">
      <div className="ra-dialog-head"><div><h2 id="ra-dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
        <button className="ra-record-button" type="button" aria-label="Close dialog" onClick={() => close()}><X size={21} aria-hidden="true" /></button></div>
      {entry.kind === 'job' && <JobForm key={job?.id} job={job} close={close} />}
      {entry.kind === 'add-applicant' && <AddApplicantForm jobs={snapshot.jobs} close={close} />}
      {enquiry && <>
        <RecordContact person={enquiry} kind="enquiries" />
        <RecordForm action={submitEnquiryStatus} className="ra-record-form">{pending => <>
          <input type="hidden" name="id" value={enquiry.id} /><input type="hidden" name="read" value={enquiry.readAt ? 'no' : 'yes'} />
          <div className="ra-dialog-actions">
            <button className="ra-button ra-outline" disabled={pending}>{enquiry.readAt ? 'Mark as unread' : 'Mark as read'}</button>
            <a className="ra-button ra-primary" href={'mailto:' + enquiry.email}><Mail size={17} aria-hidden="true" />Reply by email</a>
          </div>
        </>}</RecordForm>
      </>}
      {applicant && <>
        <RecordContact person={applicant} kind="applicants" />
        <RecordForm action={submitApplicantStage} className="ra-record-form">{pending => <>
          <input type="hidden" name="id" value={applicant.id} />
          <label>Hiring stage<select name="stage" defaultValue={applicant.stage} key={applicant.stage}>{applicantStages.map(stage => <option key={stage}>{stage}</option>)}</select></label>
          <div className="ra-dialog-actions"><button className="ra-button ra-primary" disabled={pending}>{pending ? 'Saving…' : 'Update stage'}</button></div>
        </>}</RecordForm>
      </>}
    </div>
  </dialog>;
}
