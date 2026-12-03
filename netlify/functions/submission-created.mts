import nodemailer from 'nodemailer';

// Runs automatically after Netlify Forms verifies a submission (spam is filtered out first)
// and emails the rental application to the leasing inbox via Gmail SMTP.

const LEASING_EMAIL = process.env.LEASING_EMAIL || 'Loft22apartments@gmail.com';

const FIELD_LABELS: Array<[string, string]> = [
  ['Selected_Unit', 'Selected Door'],
  ['Primary_Applicant_Name', 'Primary Applicant Name'],
  ['Primary_Applicant_Age', 'Primary Applicant Age'],
  ['email', 'Email Address'],
  ['Phone_Number', 'Phone Number'],
  ['Desired_Move_In_Date', 'Desired Move-In Date'],
  ['Number_of_Occupants', 'Number of Occupants'],
  ['All_Occupants_Names_And_Ages', 'All Other Occupants (Names & Ages)'],
  ['Monthly_Household_Income', 'Combined Monthly Income'],
  ['Employer_Occupation', 'Employer / Occupation'],
  ['Additional_Notes', 'Additional Notes'],
];

interface SubmissionPayload {
  form_name?: string;
  created_at?: string;
  id?: string;
  data?: Record<string, unknown>;
}

const str = (v: unknown) => (v === undefined || v === null ? '' : String(v).trim());

export const handler = async (event: { body: string | null }) => {
  let payload: SubmissionPayload = {};
  try {
    payload = JSON.parse(event.body || '{}').payload || {};
  } catch {
    return { statusCode: 400, body: 'Invalid submission payload' };
  }

  if (payload.form_name !== 'rental-application') {
    return { statusCode: 200, body: 'Ignored' };
  }

  const pass = process.env.SMTP_PASS;
  if (!pass) {
    console.error('SMTP_PASS is not set; cannot email rental application', payload.id);
    return { statusCode: 500, body: 'Email not configured' };
  }

  const data = payload.data || {};
  const applicantEmail = str(data.email);
  const applicantName = str(data.Primary_Applicant_Name) || 'Applicant';
  const subject =
    str(data.subject) || `Rental Application: ${str(data.Selected_Unit)} - ${applicantName}`;

  const lines = [
    `New rental application for Loft22 Apartments`,
    `Submitted: ${str(payload.created_at) || new Date().toISOString()}`,
    `Submission ID: ${str(payload.id)}`,
    '--------------------------------------------------------',
    ...FIELD_LABELS.map(([key, label]) => `${label}: ${str(data[key]) || '—'}`),
    'Pets Policy Acknowledged: No Pets Allowed',
  ];

  const user = process.env.SMTP_USER || LEASING_EMAIL;
  const port = Number(process.env.SMTP_PORT) || 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from: `"Loft22 Applications" <${user}>`,
      to: LEASING_EMAIL,
      replyTo: applicantEmail || undefined,
      subject,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('Failed to email rental application', payload.id, err);
    return { statusCode: 500, body: 'Email delivery failed' };
  }

  return { statusCode: 200, body: 'Application emailed' };
};
