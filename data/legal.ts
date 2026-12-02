import { BRAND } from './site';

// TODO(client): Obtain approved privacy and terms copy before publishing.
export const legal = {
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'The enquiry and application forms collect your name, email address, phone number, message and any company name you provide. Candidates may optionally upload a CV.',
      'The Google Maps embed can send technical information to Google when loaded. WhatsApp is governed by its own privacy terms.',
      'For questions about how ' + BRAND + ' handles information, use the contact email below.',
    ],
  },
  terms: {
    title: 'Terms',
    paragraphs: [
      'The role examples describe the types of work we recruit for. For current opportunities, contact the recruitment team.',
      'Shortlist estimates are for planning. The details of recruitment services, placement terms and any replacement support are agreed in writing for each engagement.',
    ],
  },
} as const;

export const recruitmentPrivacy = {
  active: 'The recruitment team can access submitted details and CVs in its private workspace to review applications, respond to enquiries and contact candidates about their submissions.',
  preview: 'During this preview, the server validates submissions and discards any CV after validation. To reach a recruiter, contact us by email or phone.',
};
