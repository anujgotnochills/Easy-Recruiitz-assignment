import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync, type StatementSync } from 'node:sqlite';
import type { Applicant, ApplicantStage, Enquiry, JobPost, RecruitmentSnapshot } from './recruitment';
import { isRecruitmentDemo, recruitmentEnabled } from './recruitment-config';
import { seedRecruitmentDemo } from './recruitment-demo';
import type { ContactInput } from './validation';

let connection: DatabaseSync | undefined;

function database() {
  if (connection) return connection;
  const demo = isRecruitmentDemo();
  const file = resolve(demo ? '.recruitment/demo.sqlite' : (process.env.RECRUITMENT_DB_PATH || '.recruitment/workspace.sqlite'));
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, location TEXT NOT NULL,
        employmentType TEXT NOT NULL, description TEXT NOT NULL, status TEXT NOT NULL,
        createdAt TEXT NOT NULL, isDemo INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS enquiries (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, company TEXT NOT NULL,
        message TEXT NOT NULL, audience TEXT NOT NULL, createdAt TEXT NOT NULL, readAt TEXT,
        cvName TEXT, cvData BLOB
      );
      CREATE TABLE IF NOT EXISTS applicants (
        id TEXT PRIMARY KEY, jobId TEXT NOT NULL REFERENCES jobs(id), name TEXT NOT NULL, email TEXT NOT NULL,
        phone TEXT NOT NULL, message TEXT NOT NULL, stage TEXT NOT NULL, createdAt TEXT NOT NULL,
        cvName TEXT, cvData BLOB, UNIQUE(jobId, email COLLATE NOCASE)
      );
    `);
    if (demo) seedRecruitmentDemo(db);
    connection = db;
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

const now = () => new Date().toISOString();
const rows = <T>(statement: StatementSync) => statement.all().map(row => ({ ...row })) as T[];

export function getRecruitmentSnapshot(): RecruitmentSnapshot {
  const db = database();
  db.exec('BEGIN');
  try {
    return {
      jobs: rows<JobPost>(db.prepare('SELECT * FROM jobs ORDER BY createdAt DESC, id')),
      enquiries: rows<Enquiry>(db.prepare(`SELECT id, name, email, phone, company, message, audience, createdAt, readAt, cvName
        FROM enquiries ORDER BY createdAt DESC, id`)),
      applicants: rows<Applicant>(db.prepare(`SELECT a.id, jobId, j.title AS jobTitle, a.name, email, phone, message, stage, a.createdAt, cvName
        FROM applicants a JOIN jobs j ON j.id = a.jobId ORDER BY a.createdAt DESC, a.id`)),
    };
  } finally {
    db.exec('COMMIT');
  }
}

export function getPublishedJobs() {
  if (!recruitmentEnabled()) return [];
  return rows<JobPost>(database().prepare("SELECT * FROM jobs WHERE status = 'Published' AND isDemo = 0 ORDER BY createdAt DESC, id"));
}

export function getPublishedJob(id: string) {
  if (!recruitmentEnabled()) return undefined;
  return database().prepare("SELECT * FROM jobs WHERE id = ? AND status = 'Published' AND isDemo = 0").get(id) as JobPost | undefined;
}

export function saveJob(job: Omit<JobPost, 'createdAt' | 'isDemo'>) {
  const fields = [job.title, job.category, job.location, job.employmentType, job.description, job.status];
  if (job.id) {
    return database().prepare('UPDATE jobs SET title = ?, category = ?, location = ?, employmentType = ?, description = ?, status = ? WHERE id = ?')
      .run(...fields, job.id).changes > 0;
  }
  const slug = job.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'job';
  database().prepare('INSERT INTO jobs (id, title, category, location, employmentType, description, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(slug + '-' + randomUUID().replaceAll('-', '').slice(0, 12), ...fields, now());
  return true;
}

export async function saveEnquiry(input: ContactInput) {
  const data = input.cv ? new Uint8Array(await input.cv.arrayBuffer()) : null;
  database().prepare(`INSERT INTO enquiries (id, name, email, phone, company, message, audience, createdAt, cvName, cvData)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(randomUUID(), input.name, input.email, input.phone, input.company, input.message, input.audience, now(), input.cv?.name ?? null, data);
}

export function setEnquiryRead(id: string, read: boolean) {
  return database().prepare('UPDATE enquiries SET readAt = ? WHERE id = ?').run(read ? now() : null, id).changes > 0;
}

export async function addApplicant(jobId: string, input: Pick<ContactInput, 'name' | 'email' | 'phone' | 'message' | 'cv'>, fromWebsite = false) {
  const data = input.cv ? new Uint8Array(await input.cv.arrayBuffer()) : null;
  const result = database().prepare(`INSERT INTO applicants (id, jobId, name, email, phone, message, stage, createdAt, cvName, cvData)
    SELECT ?, id, ?, ?, ?, ?, 'Applied', ?, ?, ? FROM jobs WHERE id = ? AND (? = 0 OR (status = 'Published' AND isDemo = 0))
    ON CONFLICT(jobId, email) DO NOTHING`)
    .run(randomUUID(), input.name, input.email, input.phone, input.message, now(), input.cv?.name ?? null, data, jobId, Number(fromWebsite));

  if (result.changes) return 'saved';
  const eligible = fromWebsite ? getPublishedJob(jobId) : database().prepare('SELECT id FROM jobs WHERE id = ?').get(jobId);
  return eligible ? 'duplicate' : 'unavailable';
}

export function setApplicantStage(id: string, stage: ApplicantStage) {
  return database().prepare('UPDATE applicants SET stage = ? WHERE id = ?').run(stage, id).changes > 0;
}

export function getCv(kind: 'applicants' | 'enquiries', id: string) {
  const sql = kind === 'applicants' ? 'SELECT cvName, cvData FROM applicants WHERE id = ?' : 'SELECT cvName, cvData FROM enquiries WHERE id = ?';
  return database().prepare(sql).get(id) as { cvName: string | null; cvData: Uint8Array | null } | undefined;
}
