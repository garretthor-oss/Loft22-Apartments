import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

interface DoorUnit {
  id: string;
  floor: 'upstairs' | 'downstairs';
  available: boolean;
  floorLabel: string;
  perk: string;
}

type ApplicationStatus = 'new' | 'reviewing' | 'approved' | 'declined';
type DeliveryStatus =
  | 'sent_smtp'
  | 'sent_resend'
  | 'relayed_formsubmit'
  | 'needs_activation'
  | 'saved_only';

interface RentalApplication {
  id: string;
  createdAt: string;
  status: ApplicationStatus;
  deliveryStatus: DeliveryStatus;
  deliveryNote: string;
  selectedUnit: string;
  floorLabel: string;
  primaryApplicantName: string;
  primaryApplicantAge: number;
  emailAddress: string;
  phoneNumber: string;
  desiredMoveInDate: string;
  numberOfOccupants: string;
  allOccupantsNamesAndAges: string;
  monthlyHouseholdIncome: string;
  employerOccupation: string;
  additionalNotes: string;
}

interface AdminCredential {
  salt: string;
  hash: string;
}

interface StoreData {
  units: DoorUnit[];
  applications: RentalApplication[];
  adminCredential: AdminCredential | null;
}

const DEFAULT_UNITS: DoorUnit[] = [
  {
    id: 'Unit 5',
    floor: 'upstairs',
    available: false,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 6',
    floor: 'upstairs',
    available: true,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 7',
    floor: 'upstairs',
    available: false,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 8',
    floor: 'upstairs',
    available: true,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 1',
    floor: 'downstairs',
    available: false,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 2',
    floor: 'downstairs',
    available: true,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 3',
    floor: 'downstairs',
    available: false,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 4',
    floor: 'downstairs',
    available: true,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const LEASING_EMAIL =
  process.env.LEASING_EMAIL?.trim() || 'Loft22apartments@gmail.com';

let storeLock: Promise<void> = Promise.resolve();

function withStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = storeLock.then(fn, fn);
  storeLock = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function readStore(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      units: Array.isArray(parsed.units) && parsed.units.length === 8 ? parsed.units : DEFAULT_UNITS,
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    const initial: StoreData = {
      units: DEFAULT_UNITS,
      applications: [],
      adminCredential: null,
    };
    await writeStore(initial);
    return initial;
  }
}

async function writeStore(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = path.resolve(DATA_DIR, `store.${crypto.randomUUID()}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, STORE_PATH);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildApplicationText(appRecord: RentalApplication): string {
  return [
    `REFERENCE ID: ${appRecord.id}`,
    `PROPERTY: Loft22 Apartments (Loft22Apartments.com) — 13400 N 22nd St, Phoenix, AZ 85022`,
    `MONTHLY RATE: $1,995/mo base rent + $105/mo admin, trash & landscaping fees ($2,100/mo total)`,
    `SELECTED DOOR: ${appRecord.selectedUnit} (${appRecord.floorLabel})`,
    `--------------------------------------------------------`,
    `Primary Applicant Name: ${appRecord.primaryApplicantName} (Age: ${appRecord.primaryApplicantAge})`,
    `Email Address: ${appRecord.emailAddress}`,
    `Phone Number: ${appRecord.phoneNumber}`,
    `Desired Move-In Date: ${appRecord.desiredMoveInDate}`,
    `Total Occupants: ${appRecord.numberOfOccupants}`,
    `All Other Occupants (Names & Ages - 18+ on lease): ${appRecord.allOccupantsNamesAndAges}`,
    `Combined Monthly Income: ${appRecord.monthlyHouseholdIncome}`,
    `Current Employer / Occupation: ${appRecord.employerOccupation}`,
    `Pets Policy Acknowledged: No Pets Allowed`,
    `Additional Notes: ${appRecord.additionalNotes || 'None'}`,
  ].join('\n');
}

function buildApplicationHtml(appRecord: RentalApplication): string {
  const rows: Array<[string, string]> = [
    ['Reference ID', appRecord.id],
    ['Selected Residence', `${appRecord.selectedUnit} (${appRecord.floorLabel})`],
    ['Monthly Rate', '$1,995/mo base + $105/mo fees ($2,100/mo total)'],
    ['Primary Applicant', `${appRecord.primaryApplicantName} (Age ${appRecord.primaryApplicantAge})`],
    ['Email Address', appRecord.emailAddress],
    ['Phone Number', appRecord.phoneNumber],
    ['Desired Move-In Date', appRecord.desiredMoveInDate],
    ['Total Occupants', appRecord.numberOfOccupants],
    ['Other Occupants (18+ on lease)', appRecord.allOccupantsNamesAndAges],
    ['Combined Monthly Income', appRecord.monthlyHouseholdIncome],
    ['Employer / Occupation', appRecord.employerOccupation],
    ['No-Pet Policy', 'Acknowledged (No Pets Allowed)'],
    ['Additional Notes', appRecord.additionalNotes || 'None'],
  ];

  const rowsHtml = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e2dc;font-weight:600;color:#57606a;width:230px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e2dc;color:#181c20;">${escapeHtml(val)}</td>
        </tr>
      `
    )
    .join('');

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:680px;margin:0 auto;background:#faf9f6;padding:24px;">
      <div style="background:#ffffff;border:1px solid #e5e2dc;border-radius:12px;overflow:hidden;">
        <div style="background:#181c20;color:#ffffff;padding:20px 24px;">
          <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#d88a6c;font-weight:700;">Loft22 Apartments &bull; New Rental Application</div>
          <h2 style="margin:6px 0 0;font-size:20px;">${escapeHtml(appRecord.selectedUnit)} &mdash; ${escapeHtml(appRecord.primaryApplicantName)}</h2>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${rowsHtml}
        </table>
        <div style="padding:16px 24px;background:#f3f1ec;font-size:12px;color:#57606a;">
          Submitted via Loft22Apartments.com &bull; Reply directly to this email to contact ${escapeHtml(appRecord.primaryApplicantName)}.
        </div>
      </div>
    </div>
  `;
}

function getConfiguredTransport(): 'smtp' | 'resend' | 'relay' {
  if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) {
    return 'smtp';
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    return 'resend';
  }
  return 'relay';
}

async function deliverApplicationEmail(
  appRecord: RentalApplication,
  originHeader?: string
): Promise<{ deliveryStatus: DeliveryStatus; deliveryNote: string }> {
  const subject = `Rental Application: ${appRecord.selectedUnit} - ${appRecord.primaryApplicantName} [${appRecord.id}]`;
  const textBody = buildApplicationText(appRecord);
  const htmlBody = buildApplicationHtml(appRecord);

  // 1. Direct SMTP via Nodemailer (best for Gmail App Password -> Loft22apartments@gmail.com)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT || '465');
      const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from: `"Loft22 Apartments" <${smtpUser}>`,
        to: LEASING_EMAIL,
        replyTo: appRecord.emailAddress,
        subject,
        text: textBody,
        html: htmlBody,
      });
      return {
        deliveryStatus: 'sent_smtp',
        deliveryNote: `Delivered directly via SMTP to ${LEASING_EMAIL}.`,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'SMTP error';
      console.error('SMTP delivery error:', message);
    }
  }

  // 2. Resend API if configured
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromAddress =
        process.env.RESEND_FROM?.trim() || 'Loft22 Apartments <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [LEASING_EMAIL],
          reply_to: appRecord.emailAddress,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (res.ok) {
        return {
          deliveryStatus: 'sent_resend',
          deliveryNote: `Delivered via Resend to ${LEASING_EMAIL}.`,
        };
      }
      const errText = await res.text();
      console.error('Resend API error:', errText);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Resend error';
      console.error('Resend delivery error:', message);
    }
  }

  // 3. Server-side FormSubmit relay (avoids browser CORS / adblocker issues)
  try {
    const referer =
      process.env.APP_URL?.trim() && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.trim()
        : originHeader || 'https://loft22apartments.com';

    const relayRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(LEASING_EMAIL)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: referer,
          Referer: referer,
        },
        body: JSON.stringify({
          _subject: subject,
          _replyto: appRecord.emailAddress,
          _template: 'table',
          _captcha: 'false',
          Reference_ID: appRecord.id,
          Property:
            'Loft22 Apartments — 13400 N 22nd St, Phoenix, AZ ($1,995/mo + $105 fees = $2,100/mo)',
          Selected_Unit: `${appRecord.selectedUnit} (${appRecord.floorLabel})`,
          Primary_Applicant_Name: appRecord.primaryApplicantName,
          Primary_Applicant_Age: String(appRecord.primaryApplicantAge),
          Email_Address: appRecord.emailAddress,
          Phone_Number: appRecord.phoneNumber,
          Desired_Move_In_Date: appRecord.desiredMoveInDate,
          Number_of_Occupants: appRecord.numberOfOccupants,
          All_Occupants_Names_And_Ages: appRecord.allOccupantsNamesAndAges,
          Monthly_Household_Income: appRecord.monthlyHouseholdIncome,
          Employer_Occupation: appRecord.employerOccupation,
          Additional_Notes: appRecord.additionalNotes || 'None',
        }),
      }
    );

    const relayJson = (await relayRes.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;

    if (
      relayRes.ok &&
      relayJson &&
      (relayJson.success === true || relayJson.success === 'true')
    ) {
      return {
        deliveryStatus: 'relayed_formsubmit',
        deliveryNote: `Relayed to ${LEASING_EMAIL}.`,
      };
    }

    const msg = relayJson?.message || `HTTP ${relayRes.status}`;
    if (msg.toLowerCase().includes('activat') || msg.toLowerCase().includes('confirm')) {
      return {
        deliveryStatus: 'needs_activation',
        deliveryNote: `Saved on server. Check ${LEASING_EMAIL} for a FormSubmit activation link or configure Gmail SMTP credentials.`,
      };
    }

    return {
      deliveryStatus: 'saved_only',
      deliveryNote: `Saved in Leasing Portal (${msg}). Configure Gmail SMTP for instant inbox delivery.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Relay unreachable';
    return {
      deliveryStatus: 'saved_only',
      deliveryNote: `Saved in Leasing Portal (${message}).`,
    };
  }
}

// --- Security Helpers ---
function hashPasscode(passcode: string, saltHex?: string): AdminCredential {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeAgainstCredential(
  passcode: string,
  cred: AdminCredential
): boolean {
  const candidate = crypto.scryptSync(passcode, cred.salt, 64);
  const expected = Buffer.from(cred.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSignedToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'leasing_admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
      jti: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const a = Buffer.from(sigB64);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return (
      parsed.role === 'leasing_admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySignedToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  next();
}

// Basic in-memory submission rate limit per IP
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

function sanitizeString(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Public: list units and availability
  app.get('/api/units', async (_req: Request, res: Response) => {
    try {
      const store = await readStore();
      res.json({ units: store.units });
    } catch {
      res.status(500).json({ error: 'Unable to load units.' });
    }
  });

  // Public: submit rental application
  app.post('/api/applications', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many applications submitted from this connection. Please try again in a few minutes.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const selectedUnit = sanitizeString(body.selectedUnit, 32);
    const primaryApplicantName = sanitizeString(body.primaryApplicantName, 120);
    const primaryApplicantAge = Number(body.primaryApplicantAge);
    const emailAddress = sanitizeString(body.emailAddress, 160);
    const phoneNumber = sanitizeString(body.phoneNumber, 40);
    const desiredMoveInDate = sanitizeString(body.desiredMoveInDate, 20);
    const numberOfOccupants = sanitizeString(body.numberOfOccupants, 40);
    const allOccupantsNamesAndAges = sanitizeString(body.allOccupantsNamesAndAges, 600);
    const monthlyHouseholdIncome = sanitizeString(body.monthlyHouseholdIncome, 100);
    const employerOccupation = sanitizeString(body.employerOccupation, 140);
    const additionalNotes = sanitizeString(body.additionalNotes, 1200);

    if (!primaryApplicantName || primaryApplicantName.length < 2) {
      res.status(400).json({ error: 'Please enter the primary applicant full legal name.' });
      return;
    }
    if (!Number.isInteger(primaryApplicantAge) || primaryApplicantAge < 18 || primaryApplicantAge > 120) {
      res.status(400).json({ error: 'Primary applicant must be 18 years of age or older.' });
      return;
    }
    if (!EMAIL_RE.test(emailAddress)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phoneNumber.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desiredMoveInDate)) {
      res.status(400).json({ error: 'Please select a valid move-in date.' });
      return;
    }
    if (!numberOfOccupants || !allOccupantsNamesAndAges || !monthlyHouseholdIncome || !employerOccupation) {
      res.status(400).json({ error: 'Please complete all required application fields.' });
      return;
    }

    const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const shortRand = crypto.randomBytes(2).toString('hex').toUpperCase();
    const referenceId = `L22-${dateStamp}-${shortRand}`;

    const createdRecord = await withStoreLock(async () => {
      const store = await readStore();
      const targetUnit = store.units.find((u) => u.id === selectedUnit);
      if (!targetUnit || !targetUnit.available) {
        return null;
      }

      const record: RentalApplication = {
        id: referenceId,
        createdAt: new Date().toISOString(),
        status: 'new',
        deliveryStatus: 'saved_only',
        deliveryNote: 'Processing email delivery...',
        selectedUnit: targetUnit.id,
        floorLabel: targetUnit.floorLabel,
        primaryApplicantName,
        primaryApplicantAge,
        emailAddress,
        phoneNumber,
        desiredMoveInDate,
        numberOfOccupants,
        allOccupantsNamesAndAges,
        monthlyHouseholdIncome,
        employerOccupation,
        additionalNotes,
      };

      store.applications.unshift(record);
      await writeStore(store);
      return record;
    });

    if (!createdRecord) {
      res.status(400).json({
        error: 'The selected apartment unit is no longer available. Please choose another open door.',
      });
      return;
    }

    const originHeader =
      typeof req.headers.origin === 'string'
        ? req.headers.origin
        : `${req.protocol}://${req.get('host') || 'loft22apartments.com'}`;

    const delivery = await deliverApplicationEmail(createdRecord, originHeader);

    await withStoreLock(async () => {
      const store = await readStore();
      const idx = store.applications.findIndex((a) => a.id === createdRecord.id);
      if (idx !== -1) {
        store.applications[idx].deliveryStatus = delivery.deliveryStatus;
        store.applications[idx].deliveryNote = delivery.deliveryNote;
        await writeStore(store);
      }
    });

    const summary = buildApplicationText(createdRecord);
    const subject = `Rental Application: ${createdRecord.selectedUnit} (${createdRecord.floorLabel}) - ${createdRecord.primaryApplicantName} [${createdRecord.id}]`;

    res.status(201).json({
      ok: true,
      applicationId: createdRecord.id,
      deliveryStatus: delivery.deliveryStatus,
      deliveryNote: delivery.deliveryNote,
      leasingEmail: LEASING_EMAIL,
      summary,
      gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        LEASING_EMAIL
      )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`,
    });
  });

  // Admin: check passcode setup status
  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    const store = await readStore();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envConfigured = Boolean(envPasscode);
    const hasClaimedPasscode = Boolean(store.adminCredential);
    res.json({
      envConfigured,
      hasClaimedPasscode,
      needsSetup: !envConfigured && !hasClaimedPasscode,
      emailTransport: getConfiguredTransport(),
      leasingEmail: LEASING_EMAIL,
    });
  });

  // Admin: first-run setup (only when ADMIN_PASSCODE env var is unset and no hash saved)
  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(409).json({ error: 'Admin passcode is managed via environment configuration.' });
      return;
    }

    const passcode = sanitizeString((req.body as Record<string, unknown>)?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters.' });
      return;
    }

    const claimed = await withStoreLock(async () => {
      const store = await readStore();
      if (store.adminCredential) {
        return false;
      }
      store.adminCredential = hashPasscode(passcode);
      await writeStore(store);
      return true;
    });

    if (!claimed) {
      res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
      return;
    }

    res.json({ token: createSignedToken() });
  });

  // Admin: login
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const passcode = sanitizeString((req.body as Record<string, unknown>)?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Please enter your passcode.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!verifyEnvPasscode(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid passcode.' });
        return;
      }
      res.json({ token: createSignedToken() });
      return;
    }

    const store = await readStore();
    if (!store.adminCredential) {
      res.status(400).json({ error: 'No admin passcode configured yet.' });
      return;
    }

    if (!verifyPasscodeAgainstCredential(passcode, store.adminCredential)) {
      res.status(401).json({ error: 'Invalid passcode.' });
      return;
    }

    res.json({ token: createSignedToken() });
  });

  // Admin: get applications + units
  app.get('/api/admin/applications', requireAdminAuth, async (_req: Request, res: Response) => {
    const store = await readStore();
    res.json({
      applications: store.applications,
      units: store.units,
      emailTransport: getConfiguredTransport(),
      leasingEmail: LEASING_EMAIL,
    });
  });

  // Admin: update application review status
  app.patch('/api/admin/applications/:id', requireAdminAuth, async (req: Request, res: Response) => {
    const appId = sanitizeString(req.params.id, 40);
    const status = sanitizeString((req.body as Record<string, unknown>)?.status, 20) as ApplicationStatus;
    if (!['new', 'reviewing', 'approved', 'declined'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }

    const updated = await withStoreLock(async () => {
      const store = await readStore();
      const target = store.applications.find((a) => a.id === appId);
      if (!target) return null;
      target.status = status;
      await writeStore(store);
      return target;
    });

    if (!updated) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    res.json({ application: updated });
  });

  // Admin: resend email for an application
  app.post('/api/admin/applications/:id/resend', requireAdminAuth, async (req: Request, res: Response) => {
    const appId = sanitizeString(req.params.id, 40);
    const store = await readStore();
    const target = store.applications.find((a) => a.id === appId);
    if (!target) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    const originHeader =
      typeof req.headers.origin === 'string'
        ? req.headers.origin
        : `${req.protocol}://${req.get('host') || 'loft22apartments.com'}`;

    const delivery = await deliverApplicationEmail(target, originHeader);

    const updated = await withStoreLock(async () => {
      const fresh = await readStore();
      const item = fresh.applications.find((a) => a.id === appId);
      if (!item) return null;
      item.deliveryStatus = delivery.deliveryStatus;
      item.deliveryNote = delivery.deliveryNote;
      await writeStore(fresh);
      return item;
    });

    res.json({ application: updated });
  });

  // Admin: toggle unit availability
  app.patch('/api/admin/units/:unitId', requireAdminAuth, async (req: Request, res: Response) => {
    const unitId = sanitizeString(req.params.unitId, 24);
    const available = (req.body as Record<string, unknown>)?.available;
    if (typeof available !== 'boolean') {
      res.status(400).json({ error: 'Boolean availability is required.' });
      return;
    }

    const updatedUnit = await withStoreLock(async () => {
      const store = await readStore();
      const unit = store.units.find((u) => u.id === unitId);
      if (!unit) return null;
      unit.available = available;
      await writeStore(store);
      return unit;
    });

    if (!updatedUnit) {
      res.status(404).json({ error: 'Unit not found.' });
      return;
    }

    res.json({ unit: updatedUnit });
  });

  // Mount Vite middleware in dev or serve dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || '3000');
  app.listen(port, '0.0.0.0', () => {
    console.log(`Loft22 Apartments server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
