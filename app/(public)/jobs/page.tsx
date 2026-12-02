import type { Metadata } from 'next';
import { JobBoard } from '@/components/JobBoard';
import { ResourcePage } from '@/components/ResourcePage';
import { content } from '@/data/content';
import { getPublishedJobs } from '@/lib/recruitment-db';

export const metadata: Metadata = {
  title: 'Job board', robots: { index: false, follow: true }, alternates: { canonical: '/jobs' },
};
export const dynamic = 'force-dynamic';

export default function JobsPage() {
  const published = getPublishedJobs();
  return <ResourcePage title={published.length ? 'Open positions' : content.pages.jobs}><JobBoard published={published} /></ResourcePage>;
}
