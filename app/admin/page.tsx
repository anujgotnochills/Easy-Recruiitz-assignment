import type { Metadata } from 'next';
import { AdminSignIn } from '@/components/admin/AdminSignIn';
import { RecruitmentWorkspace } from '@/components/admin/RecruitmentWorkspace';
import { isRecruitmentAdmin } from '@/lib/recruitment-auth';
import { adminPassword, isRecruitmentDemo } from '@/lib/recruitment-config';
import { getRecruitmentSnapshot } from '@/lib/recruitment-db';
import './admin.css';

export const metadata: Metadata = { title: 'Recruitment workspace', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
const workspaceDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  if (!await isRecruitmentAdmin()) return <AdminSignIn configured={Boolean(adminPassword())} />;
  const { view } = await searchParams;
  const section = view === 'jobs' || view === 'enquiries' || view === 'applicants' ? view : 'overview';
  return <RecruitmentWorkspace section={section} snapshot={getRecruitmentSnapshot()} demo={isRecruitmentDemo()} date={workspaceDate.format(new Date())} />;
}
