'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { jobFilters } from '@/data/jobs';
import { endRecruitmentSession, isRecruitmentAdmin, startRecruitmentSession } from '@/lib/recruitment-auth';
import { addApplicant, saveJob, setApplicantStage, setEnquiryRead } from '@/lib/recruitment-db';
import { applicantStages, employmentTypes, formText, isChoice, jobStatuses, type ActionReply } from '@/lib/recruitment';

const denied = { error: 'Your session has expired. Sign in and try again.' };
const categories = jobFilters.filter(category => category !== 'All');

export async function signIn(_: ActionReply, form: FormData): Promise<ActionReply> {
  const password = form.get('password');
  if (typeof password !== 'string' || !await startRecruitmentSession(password)) return { error: 'That password is incorrect.' };
  redirect('/admin');
}

export async function signOut() {
  await endRecruitmentSession();
  redirect('/admin');
}

export async function submitJob(_: ActionReply, form: FormData): Promise<ActionReply> {
  if (!await isRecruitmentAdmin()) return denied;
  const id = formText(form, 'id');
  const title = formText(form, 'title');
  const category = formText(form, 'category');
  const location = formText(form, 'location');
  const employmentType = formText(form, 'employmentType');
  const description = formText(form, 'description');
  const status = formText(form, 'status');

  if (title.length < 2 || title.length > 150 || location.length < 2 || location.length > 100 || description.length < 10 || description.length > 5000) {
    return { error: 'Enter a job title, location and a description of at least 10 characters.' };
  }
  if (!isChoice(categories, category) || !isChoice(employmentTypes, employmentType) || !isChoice(jobStatuses, status)) {
    return { error: 'Choose a category, employment type and status.' };
  }

  if (!saveJob({ id, title, category, location, employmentType, description, status })) return { error: 'This job could not be found.' };
  revalidatePath('/admin');
  revalidatePath('/jobs');
  if (id) revalidatePath('/jobs/' + id);
  return { success: id ? 'Job updated.' : (status === 'Published' ? 'Job published.' : 'Job saved.') };
}

export async function submitEnquiryStatus(_: ActionReply, form: FormData): Promise<ActionReply> {
  if (!await isRecruitmentAdmin()) return denied;
  const id = formText(form, 'id');
  const read = formText(form, 'read');
  if (read !== 'yes' && read !== 'no') return { error: 'Choose a read status.' };
  if (!setEnquiryRead(id, read === 'yes')) return { error: 'This enquiry could not be found.' };
  revalidatePath('/admin');
  return { success: read === 'yes' ? 'Enquiry marked as read.' : 'Enquiry marked as unread.' };
}

export async function submitApplicantStage(_: ActionReply, form: FormData): Promise<ActionReply> {
  if (!await isRecruitmentAdmin()) return denied;
  const id = formText(form, 'id');
  const stage = formText(form, 'stage');
  if (!isChoice(applicantStages, stage)) return { error: 'Choose a valid applicant stage.' };
  if (!setApplicantStage(id, stage)) return { error: 'This applicant could not be found.' };
  revalidatePath('/admin');
  return { success: 'Applicant stage updated.' };
}

export async function submitApplicant(_: ActionReply, form: FormData): Promise<ActionReply> {
  if (!await isRecruitmentAdmin()) return denied;
  const jobId = formText(form, 'jobId');
  const name = formText(form, 'name');
  const email = formText(form, 'email');
  const phone = formText(form, 'phone');
  const message = formText(form, 'message');
  if (name.length < 2 || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter the applicant’s name and a valid email address.' };
  }
  if (phone.length > 30 || message.length > 2000) return { error: 'Shorten the phone number or notes.' };
  const result = await addApplicant(jobId, { name, email, phone, message });
  if (result === 'duplicate') return { error: 'An applicant with this email already exists for this job.' };
  if (result === 'unavailable') return { error: 'Choose a job for this applicant.' };
  revalidatePath('/admin');
  return { success: 'Applicant added.' };
}
