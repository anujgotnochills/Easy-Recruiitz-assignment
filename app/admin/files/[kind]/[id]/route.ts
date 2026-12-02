import { isRecruitmentAdmin } from '@/lib/recruitment-auth';
import { getCv } from '@/lib/recruitment-db';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  if (!await isRecruitmentAdmin()) return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const { kind, id } = await params;
  if (kind !== 'applicants' && kind !== 'enquiries') return new Response(null, { status: 404 });
  const file = getCv(kind, id);
  if (!file?.cvData || !file.cvName) return new Response(null, { status: 404 });
  const name = file.cvName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return new Response(Uint8Array.from(file.cvData), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
}
