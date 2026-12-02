import type { JobFilter } from '@/data/jobs';
import type { Audience } from '@/data/site';

export const jobStatuses = ['Draft', 'Published', 'Closed'] as const;
export const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'] as const;
export const applicantStages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'] as const;

export type JobStatus = (typeof jobStatuses)[number];
export type EmploymentType = (typeof employmentTypes)[number];
export type ApplicantStage = (typeof applicantStages)[number];

export type JobPost = {
  id: string; title: string; category: Exclude<JobFilter, 'All'>; location: string;
  employmentType: EmploymentType; description: string; status: JobStatus; createdAt: string;
  isDemo: number;
};

export type Enquiry = {
  id: string; name: string; email: string; phone: string; company: string;
  message: string; audience: Audience; createdAt: string; readAt: string | null; cvName: string | null;
};

export type Applicant = {
  id: string; jobId: string; jobTitle: string; name: string; email: string; phone: string;
  message: string; stage: ApplicantStage; createdAt: string; cvName: string | null;
};

export type RecruitmentSnapshot = { jobs: JobPost[]; enquiries: Enquiry[]; applicants: Applicant[] };
export type ActionReply = { error?: string; success?: string };

const shortDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
export const formatRecruitmentDate = (date: string) => shortDate.format(new Date(date));

export function formText(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export function isChoice<T extends string>(choices: readonly T[], value: string): value is T {
  return (choices as readonly string[]).includes(value);
}
