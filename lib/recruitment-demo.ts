import type { DatabaseSync } from 'node:sqlite';
import type { ApplicantStage } from './recruitment';

const roles = [
  ['Senior Product Designer', 'Tech', 'Bengaluru', 'Full-time', 'Lead product design for a growing SaaS team.'],
  ['Full Stack Developer', 'Tech', 'Remote', 'Full-time', 'Build user-facing features and maintain web services.'],
  ['Talent Acquisition Specialist', 'Non-Tech', 'New Delhi', 'Full-time', 'Run sourcing and interview coordination across several teams.'],
  ['Marketing Manager', 'Non-Tech', 'Mumbai', 'Full-time', 'Develop campaigns and manage the marketing calendar.'],
  ['Data Analyst', 'Tech', 'Gurugram', 'Contract', 'Build reports and investigate trends in commercial data.'],
  ['Head of Operations', 'Leadership', 'New Delhi', 'Full-time', 'Oversee business operations and cross-functional projects.'],
  ['Customer Success Associate', 'Non-Tech', 'Pune', 'Full-time', 'Help customers onboard and get value from the service.'],
  ['Cloud Platform Engineer', 'Tech', 'Hyderabad', 'Contract', 'Maintain cloud infrastructure and deployment pipelines.'],
  ['Finance Associate', 'Non-Tech', 'New Delhi', 'Full-time', 'Support accounts and monthly financial reporting.'],
];

const people = [
  'Ananya Sharma', 'Rohan Mehta', 'Priya Patel', 'Arjun Rao', 'Neha Verma', 'Kavya Singh',
  'Aarav Das', 'Meera Shah', 'Ishaan Nair', 'Tara Kapoor', 'Vikram Joshi', 'Diya Gupta',
  'Kabir Bhat', 'Sneha Jain', 'Aditya Sen', 'Nisha Iyer', 'Karan Kumar', 'Sara Ali',
  'Aditi Roy', 'Neil Sethi', 'Simran Kaur', 'Rahul Sood', 'Mira Menon', 'Dev Malhotra',
];

const messages = [
  ['Meera Kapoor', 'Studio North', 'We’re looking to hire a product design team in Bengaluru this quarter. Can you share your availability?'],
  ['Vikram Sinha', 'Vertex Technologies', 'I’d like to discuss contract staffing for three engineering positions.'],
  ['Sana Iqbal', '', 'I’m exploring new opportunities in talent acquisition and would love to share my profile.'],
  ['Ritika Arora', 'Meridian Labs', 'Could you share more about your executive search service and typical timelines?'],
];

function ago(days: number) {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

export function seedRecruitmentDemo(db: DatabaseSync) {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec('CREATE TABLE IF NOT EXISTS demo_seed (id INTEGER PRIMARY KEY)');
    if (db.prepare('INSERT OR IGNORE INTO demo_seed VALUES (1)').run().changes) {
      const job = db.prepare('INSERT INTO jobs VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)');
      roles.forEach((role, index) => job.run('demo-job-' + index, ...role, index === 8 ? 'Draft' : 'Published', ago(index + 1)));

      const stages: ApplicantStage[] = ['Interview', 'Screening', 'Applied', 'Offer', 'Applied', 'Hired', 'Interview', 'Screening', 'Screening', 'Offer', 'Interview', 'Interview', 'Screening', 'Screening'];
      const applicant = db.prepare('INSERT INTO applicants (id, jobId, name, email, phone, message, stage, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
      people.forEach((name, index) => applicant.run('demo-applicant-' + index, 'demo-job-' + (index % 8), name,
        name.toLowerCase().replace(' ', '.') + '@example.com', '', 'Interested in this position.', stages[index] ?? 'Applied', ago(index * 0.7 + 0.1)));

      const enquiry = db.prepare('INSERT INTO enquiries (id, name, email, phone, company, message, audience, createdAt, readAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
      messages.forEach(([name, company, message], index) => enquiry.run('demo-enquiry-' + index, name,
        name.toLowerCase().replace(' ', '.') + '@example.com', '', company, message, company ? 'employer' : 'candidate', ago(index * 0.8 + 0.05), index === 3 ? ago(1) : null));
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
