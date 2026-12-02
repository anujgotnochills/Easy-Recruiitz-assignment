'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays, CalendarRange, ChevronRight, ClipboardList,
  Globe2, Inbox, LayoutGrid, LogOut, Mail, Plus, Search, UsersRound } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { signOut } from '@/app/admin/actions';
import emblem from '@/assets/emblem.png';
import { applicantStages, formatRecruitmentDate, jobStatuses, type Applicant, type Enquiry, type JobPost, type RecruitmentSnapshot } from '@/lib/recruitment';
import { RecordDialog, type WorkspaceDialog } from './RecordDialog';

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'jobs', label: 'Job postings', icon: BriefcaseBusiness },
  { id: 'applicants', label: 'Applicants', icon: UsersRound },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
] as const;
type Section = (typeof navigation)[number]['id'];

const stages = [
  { name: 'Applied', color: '#3767e8' },
  { name: 'Screening', color: '#7856dc' },
  { name: 'Interview', color: '#ef9d36' },
  { name: 'Offer', color: '#259eb5' },
  { name: 'Hired', color: '#28a979' },
  { name: 'Rejected', color: '#cb6174' },
] as const;

const sectionHref = (section: Section) => section === 'overview' ? '/admin' : '/admin?view=' + section;
const statusClass = (status: string) => 'ra-status ra-status-' + status.toLowerCase();

function Initials({ name, index }: { name: string; index: number }) {
  const letters = name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  return <span aria-hidden="true" className={`ra-initials ra-avatar-${index % 4}`}>{letters}</span>;
}

function Status({ status }: { status: string }) {
  return <span className={statusClass(status)}><span aria-hidden="true" />{status}</span>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="ra-empty"><Inbox size={25} aria-hidden="true" /><p>{children}</p></div>;
}

function PanelTitle({ title, description, link, label }: { title: string; description?: string; link?: Section; label?: string }) {
  return <div className="ra-panel-heading">
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    {link && <Link className="ra-text-link" href={sectionHref(link)}>{label ?? 'View all'}</Link>}
  </div>;
}

function ApplicantTable({ applicants, open }: { applicants: Applicant[]; open: (id: string) => void }) {
  if (!applicants.length) return <EmptyState>No applicants to show.</EmptyState>;
  return <div className="ra-table-scroll"><table className="ra-table ra-applicants-table">
    <thead><tr><th scope="col">Candidate</th><th scope="col">Job role</th><th scope="col">Stage</th><th scope="col">Applied on</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{applicants.map((applicant, index) => <tr key={applicant.id}>
      <td><button className="ra-table-person" type="button" onClick={() => open(applicant.id)}>
        <Initials index={index} name={applicant.name} /><span><strong>{applicant.name}</strong><small className="ra-applicant-email">{applicant.email}</small>
          <small className="ra-applicant-role-mobile">{applicant.jobTitle}</small></span>
      </button></td>
      <td>{applicant.jobTitle}</td><td><Status status={applicant.stage} /></td><td className="ra-nowrap">{formatRecruitmentDate(applicant.createdAt)}</td>
      <td><button className="ra-record-button" type="button" aria-label={'View ' + applicant.name} onClick={() => open(applicant.id)}><ChevronRight size={17} aria-hidden="true" /></button></td>
    </tr>)}</tbody>
  </table></div>;
}

function EnquiryList({ enquiries, open, compact = false }: { enquiries: Enquiry[]; open: (id: string) => void; compact?: boolean }) {
  if (!enquiries.length) return <EmptyState>No enquiries to show.</EmptyState>;
  return <ul className={'ra-enquiry-list' + (compact ? ' ra-enquiry-compact' : '')}>{enquiries.map((enquiry, index) => <li key={enquiry.id}>
    <button type="button" className="ra-enquiry-row" onClick={() => open(enquiry.id)}>
      <Initials name={enquiry.name} index={index + 1} />
      <span className="ra-enquiry-text"><strong>{enquiry.name}{!enquiry.readAt && <span className="ra-unread-dot" aria-label="Unread" />}</strong>
        <small>{enquiry.company || 'Candidate enquiry'}</small>{!compact && <span className="ra-enquiry-preview">{enquiry.message}</span>}</span>
      <span className="ra-enquiry-date">{formatRecruitmentDate(enquiry.createdAt)}{!compact && <ChevronRight size={17} aria-hidden="true" />}</span>
    </button>
  </li>)}</ul>;
}

function JobTable({ jobs, applicantCounts, open }: { jobs: JobPost[]; applicantCounts: Record<string, number>; open: (id: string) => void }) {
  if (!jobs.length) return <EmptyState>No job postings to show.</EmptyState>;
  return <div className="ra-table-scroll"><table className="ra-table">
    <thead><tr><th scope="col">Job title</th><th scope="col">Status</th><th scope="col">Applicants</th><th scope="col">Created</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{jobs.map(job => <tr key={job.id}>
      <td><button className="ra-table-person" type="button" onClick={() => open(job.id)}><span className="ra-initials ra-avatar-0"><BriefcaseBusiness size={17} aria-hidden="true" /></span>
        <span><strong>{job.title}</strong><small>{job.location} · {job.employmentType}</small></span></button></td>
      <td><Status status={job.status} /></td><td>{applicantCounts[job.id] ?? 0}</td><td className="ra-nowrap">{formatRecruitmentDate(job.createdAt)}</td>
      <td className="ra-job-actions">
        {job.status === 'Published' && !job.isDemo && <a href={'/jobs/' + job.id} className="ra-record-button" aria-label={'View public posting for ' + job.title}><ArrowUpRight size={16} aria-hidden="true" /></a>}
        <button className="ra-record-button" type="button" aria-label={'Edit ' + job.title} onClick={() => open(job.id)}><ChevronRight size={17} aria-hidden="true" /></button>
      </td>
    </tr>)}</tbody>
  </table></div>;
}

function Overview({ snapshot, date, postJob, openApplicant, openEnquiry }: {
  snapshot: RecruitmentSnapshot; date: string; postJob: () => void; openApplicant: (id: string) => void; openEnquiry: (id: string) => void;
}) {
  const { jobs, applicants, enquiries } = snapshot;
  const unread = enquiries.filter(enquiry => !enquiry.readAt).length;
  const counts = stages.map(stage => ({ ...stage, count: applicants.filter(applicant => applicant.stage === stage.name).length }));
  const max = Math.max(1, ...counts.map(stage => stage.count));
  const metrics = [
    { label: 'Active jobs', value: jobs.filter(job => job.status === 'Published').length, caption: 'Published postings', icon: BriefcaseBusiness, color: 'blue', view: 'jobs' },
    { label: 'Total applicants', value: applicants.length, caption: 'Across all job postings', icon: UsersRound, color: 'purple', view: 'applicants' },
    { label: 'In interview', value: counts.find(stage => stage.name === 'Interview')?.count ?? 0, caption: 'Candidates at this stage', icon: CalendarRange, color: 'orange', view: 'applicants' },
    { label: 'Unread enquiries', value: unread, caption: 'Awaiting review', icon: Mail, color: 'green', view: 'enquiries' },
  ] as const;

  return <>
    <section className="ra-hero" aria-labelledby="ra-title">
      <div className="ra-hero-decoration" aria-hidden="true"><span /><span /><span /><i /><i /><i /></div>
      <div className="ra-hero-copy"><p className="ra-hero-date"><CalendarDays size={15} aria-hidden="true" />{date}</p>
        <h1 id="ra-title">Recruitment overview</h1><p>Manage job postings, applicants and enquiries in one place.</p></div>
      <button className="ra-button ra-hero-button" onClick={postJob}><Plus size={18} aria-hidden="true" />Post a job</button>
    </section>

    <section className="ra-metrics" aria-label="Recruitment metrics">{metrics.map(({ label, value, caption, icon: Icon, color, view }) => <Link key={label} href={sectionHref(view)} className="ra-metric">
      <div className="ra-metric-top"><span className={'ra-icon ra-' + color}><Icon size={19} aria-hidden="true" /></span><ArrowUpRight className="ra-metric-arrow" size={16} aria-hidden="true" /></div>
      <p className="ra-metric-label">{label}</p><strong>{value}</strong><small>{caption}</small>
    </Link>)}</section>

    <div className="ra-overview-grid">
      <section className="ra-panel">
        <PanelTitle title="Hiring pipeline" description="Applicants by stage" link="applicants" label="View applicants" />
        <ul className="ra-pipeline">{counts.filter(stage => stage.name !== 'Rejected' || stage.count > 0).map(stage => <li key={stage.name}>
          <span>{stage.name}</span><span className="ra-pipeline-track" aria-hidden="true"><span style={{ width: `${stage.count / max * 100}%`, backgroundColor: stage.color }} /></span><strong>{stage.count}</strong>
        </li>)}</ul>
      </section>
      <section className="ra-panel">
        <PanelTitle title="Recent enquiries" description={unread ? `${unread} unread ${unread === 1 ? 'message' : 'messages'}` : 'You’re up to date'} link="enquiries" />
        <EnquiryList enquiries={enquiries.slice(0, 3)} open={openEnquiry} compact />
      </section>
    </div>

    <section className="ra-panel ra-applicant-panel">
      <PanelTitle title="Recent applicants" description="Latest additions to your pipeline" link="applicants" />
      <ApplicantTable applicants={applicants.slice(0, 5)} open={openApplicant} />
    </section>
  </>;
}

function SectionContent({ section, snapshot, open }: { section: Exclude<Section, 'overview'>; snapshot: RecruitmentSnapshot; open: (dialog: WorkspaceDialog) => void }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [jobFilter, setJobFilter] = useState('All');
  const query = search.toLowerCase().trim();
  const matches = (...parts: string[]) => parts.some(part => part.toLowerCase().includes(query));
  const jobsView = section === 'jobs';
  const applicantsView = section === 'applicants';
  const { jobs, enquiries, applicants } = snapshot;
  const options = jobsView ? jobStatuses : applicantsView ? applicantStages : ['Unread', 'Read'];
  const title = navigation.find(item => item.id === section)?.label;
  const applicantCounts: Record<string, number> = {};
  applicants.forEach(applicant => { applicantCounts[applicant.jobId] = (applicantCounts[applicant.jobId] ?? 0) + 1; });

  return <>
    <section className="ra-section-intro">
      <div><h1>{title}</h1><p>{jobsView ? 'Create and manage the roles on your job board.' : applicantsView ? 'Review candidates and update their hiring stage.' : 'Review messages submitted through your website.'}</p></div>
      {(jobsView || applicantsView) && <button className="ra-button ra-primary" disabled={applicantsView && jobs.length === 0}
        onClick={() => open({ kind: jobsView ? 'job' : 'add-applicant' })}><Plus size={18} aria-hidden="true" />{jobsView ? 'Post a job' : 'Add applicant'}</button>}
    </section>
    <section className="ra-panel">
      <div className="ra-filters">
        <label className="ra-search"><Search size={18} aria-hidden="true" /><span className="sr-only">Search {section}</span>
          <input type="search" value={search} placeholder={jobsView ? 'Search jobs…' : `Search ${section}…`} onChange={event => setSearch(event.target.value)} /></label>
        <label><span className="sr-only">{applicantsView ? 'Filter by stage' : 'Filter by status'}</span>
          <select value={filter} onChange={event => setFilter(event.target.value)}><option value="All">{applicantsView ? 'All stages' : 'All statuses'}</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>
        {applicantsView && <label><span className="sr-only">Filter by job</span><select value={jobFilter} onChange={event => setJobFilter(event.target.value)}>
          <option value="All">All jobs</option>{jobs.map(job => <option key={job.id} value={job.id}>{job.title}</option>)}</select></label>}
      </div>
      {jobsView && <JobTable jobs={jobs.filter(job => (filter === 'All' || job.status === filter) && matches(job.title, job.location, job.category))}
        applicantCounts={applicantCounts} open={id => open({ kind: 'job', id })} />}
      {applicantsView && <ApplicantTable applicants={applicants.filter(applicant => (filter === 'All' || applicant.stage === filter) && (jobFilter === 'All' || applicant.jobId === jobFilter) && matches(applicant.name, applicant.email, applicant.jobTitle))}
        open={id => open({ kind: 'applicant', id })} />}
      {section === 'enquiries' && <EnquiryList enquiries={enquiries.filter(enquiry => (filter === 'All' || Boolean(enquiry.readAt) === (filter === 'Read')) && matches(enquiry.name, enquiry.email, enquiry.company, enquiry.message))}
        open={id => open({ kind: 'enquiry', id })} />}
    </section>
  </>;
}

export function RecruitmentWorkspace({ section, snapshot, demo, date }: { section: Section; snapshot: RecruitmentSnapshot; demo: boolean; date: string }) {
  const [dialog, setDialog] = useState<WorkspaceDialog | null>(null);
  const [notice, setNotice] = useState('');
  const unread = snapshot.enquiries.filter(enquiry => !enquiry.readAt).length;
  const open = (record: WorkspaceDialog) => { setNotice(''); setDialog(record); };
  const close = useCallback((message?: string) => { setDialog(null); if (message) setNotice(message); }, []);

  return <div className="ra-shell">
    <aside className="ra-sidebar">
      <Link href="/admin" className="ra-brand"><Image src={emblem} alt="" width={38} height={38} priority /><span><strong>Easy Recruitz</strong><small>Recruitment workspace</small></span></Link>
      <nav aria-label="Recruitment workspace" className="ra-nav">
        <span className="ra-nav-title">Workspace</span>
        {navigation.map(({ id, label, icon: Icon }) => <Link key={id} href={sectionHref(id)} className="ra-nav-link" aria-current={section === id ? 'page' : undefined}>
          <Icon size={19} aria-hidden="true" /><span>{label}</span>{id === 'enquiries' && unread > 0 && <span className="ra-nav-count">{unread}</span>}
        </Link>)}
      </nav>
      <div className="ra-sidebar-bottom">
        <a className="ra-nav-link" href="/"><Globe2 size={18} aria-hidden="true" /><span>Public website</span><ArrowUpRight size={14} aria-hidden="true" /></a>
        <div className="ra-profile"><span className="ra-initials ra-avatar-0" aria-hidden="true">ER</span><span><strong>Recruitment team</strong><small>{demo ? 'Demo workspace' : 'Administrator'}</small></span>
          {!demo && <form action={signOut}><button className="ra-record-button" aria-label="Sign out" title="Sign out"><LogOut size={17} aria-hidden="true" /></button></form>}</div>
      </div>
    </aside>

    <div className="ra-page">
      <header className="ra-topbar">
        <div className="ra-breadcrumb"><span>Workspace</span><ChevronRight size={14} aria-hidden="true" /><strong>{navigation.find(item => item.id === section)?.label}</strong></div>
        <div className="ra-top-actions">
          <a className="ra-button ra-outline ra-board-link" href="/jobs"><Globe2 size={16} aria-hidden="true" />View job board</a>
          <Link className="ra-button ra-outline ra-notification" href={sectionHref('enquiries')} aria-label={`Enquiries, ${unread} unread`} title="Enquiries"><Bell size={19} aria-hidden="true" />{unread > 0 && <i />}</Link>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="ra-content">
        {section === 'overview' ? <Overview snapshot={snapshot} date={date} postJob={() => open({ kind: 'job' })}
          openApplicant={id => open({ kind: 'applicant', id })} openEnquiry={id => open({ kind: 'enquiry', id })} /> :
          <SectionContent key={section} section={section} snapshot={snapshot} open={open} />}
        <div className="ra-notice" role="status">{notice && <span><ClipboardList size={18} aria-hidden="true" />{notice}</span>}</div>
      </main>
    </div>
    {dialog && <RecordDialog entry={dialog} snapshot={snapshot} close={close} />}
  </div>;
}
