import { useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { LEASING_EMAIL } from '../data/propertyData.ts';
import type { ApplicationSubmissionResponse, DoorUnit } from '../types.ts';

interface ApplicationSectionProps {
  units: DoorUnit[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
}

export function ApplicationSection({
  units,
  selectedUnitId,
  onSelectUnit,
}: ApplicationSectionProps) {
  const availableDoors = units.filter((u) => u.available);
  const activeDoor =
    availableDoors.find((u) => u.id === selectedUnitId) || availableDoors[0];

  const [fullName, setFullName] = useState('');
  const [applicantAge, setApplicantAge] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [occupants, setOccupants] = useState('2 Occupants');
  const [coApplicants, setCoApplicants] = useState('');
  const [income, setIncome] = useState('');
  const [employer, setEmployer] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submission, setSubmission] =
    useState<ApplicationSubmissionResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeDoor) {
      setErrorMsg('No available doors are currently open for application.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedUnit: activeDoor.id,
          primaryApplicantName: fullName,
          primaryApplicantAge: Number(applicantAge),
          emailAddress: email,
          phoneNumber: phone,
          desiredMoveInDate: moveInDate,
          numberOfOccupants: occupants,
          allOccupantsNamesAndAges: coApplicants,
          monthlyHouseholdIncome: income,
          employerOccupation: employer,
          additionalNotes: notes,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await response.json()) as
          | ApplicationSubmissionResponse
          | { error?: string };

        if (!response.ok || !('ok' in data)) {
          const message =
            'error' in data && data.error
              ? data.error
              : 'Unable to submit application. Please check your entries and try again.';
          setErrorMsg(message);
          return;
        }

        setSubmission(data);
        return;
      }

      // Static hosting (Netlify): submit directly via Netlify Forms
      const formBody = new URLSearchParams({
        'form-name': 'rental-application',
        subject: `Rental Application: ${activeDoor.id} (${activeDoor.floorLabel}) - ${fullName.trim()}`,
        Selected_Unit: `${activeDoor.id} (${activeDoor.floorLabel})`,
        Primary_Applicant_Name: fullName.trim(),
        Primary_Applicant_Age: String(Number(applicantAge)),
        email: email.trim(),
        Phone_Number: phone.trim(),
        Desired_Move_In_Date: moveInDate,
        Number_of_Occupants: occupants,
        All_Occupants_Names_And_Ages: coApplicants.trim(),
        Monthly_Household_Income: income.trim(),
        Employer_Occupation: employer.trim(),
        Additional_Notes: notes.trim() || 'None',
      });

      const netlifyRes = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });

      if (!netlifyRes.ok) {
        setErrorMsg('Unable to submit application. Please try again.');
        return;
      }

      const refId = `L22-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random()
        .toString(16)
        .slice(2, 6)
        .toUpperCase()}`;

      const summary = [
        `REFERENCE ID: ${refId}`,
        `PROPERTY: Loft22 Apartments (Loft22Apartments.com) — 13400 N 22nd St, Phoenix, AZ 85022`,
        `MONTHLY RATE: $1,995/mo base rent + $105/mo admin, trash & landscaping fees ($2,100/mo total)`,
        `SELECTED DOOR: ${activeDoor.id} (${activeDoor.floorLabel})`,
        `--------------------------------------------------------`,
        `Primary Applicant Name: ${fullName.trim()} (Age: ${Number(applicantAge)})`,
        `Email Address: ${email.trim()}`,
        `Phone Number: ${phone.trim()}`,
        `Desired Move-In Date: ${moveInDate}`,
        `Total Occupants: ${occupants}`,
        `All Other Occupants (Names & Ages - 18+ on lease): ${coApplicants.trim()}`,
        `Combined Monthly Income: ${income.trim()}`,
        `Current Employer / Occupation: ${employer.trim()}`,
        `Pets Policy Acknowledged: No Pets Allowed`,
        `Additional Notes: ${notes.trim() || 'None'}`,
      ].join('\n');

      const subject = `Rental Application: ${activeDoor.id} (${activeDoor.floorLabel}) - ${fullName.trim()} [${refId}]`;

      setSubmission({
        ok: true,
        applicationId: refId,
        deliveryStatus: 'relayed_formsubmit',
        deliveryNote: `Submitted via Netlify Forms to ${LEASING_EMAIL}.`,
        leasingEmail: LEASING_EMAIL,
        summary,
        gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
          LEASING_EMAIL
        )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`,
      });
    } catch {
      setErrorMsg(
        'Network error while submitting your application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!submission?.summary) return;
    try {
      await navigator.clipboard.writeText(submission.summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = submission.summary;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleReset = () => {
    setFullName('');
    setApplicantAge('');
    setEmail('');
    setPhone('');
    setMoveInDate('');
    setOccupants('2 Occupants');
    setCoApplicants('');
    setIncome('');
    setEmployer('');
    setNotes('');
    setErrorMsg(null);
    setSubmission(null);
  };

  return (
    <section
      id="apply"
      className="border-t border-[#E5E2DC] bg-[#F3F1EC] py-16 lg:py-20 dark:border-[#2B323D] dark:bg-[#15191F]"
    >
      <div className="mx-auto max-w-[840px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#B85D3B] uppercase dark:text-[#E08A68]">
            Direct Leasing Application
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#181C20] sm:text-4xl dark:text-[#F3F1EC]">
            Apply Now
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
            Complete the short application below. Submissions are logged directly on our leasing server and routed to{' '}
            <strong className="font-semibold text-[#181C20] dark:text-[#F3F1EC]">{LEASING_EMAIL}</strong>{' '}
            for review within <strong>1&ndash;2 business days</strong>. All occupants aged 18 and older must be listed and included on the lease.
          </p>
        </div>

        {/* Selected Door Header Bar */}
        {activeDoor && !submission && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B85D3B]/40 bg-white px-5 py-3.5 dark:border-[#E08A68]/40 dark:bg-[#1A1F27]">
            <div>
              <span className="block text-[11px] font-semibold tracking-wider text-[#B85D3B] uppercase dark:text-[#E08A68]">
                Selected Residence
              </span>
              <strong className="font-display text-sm font-bold text-[#181C20] dark:text-[#F3F1EC]">
                Applying for: {activeDoor.id} ({activeDoor.floor === 'upstairs' ? 'Upstairs' : 'Downstairs'} &middot; $1,995/mo + $105 fees = $2,100/mo)
              </strong>
            </div>
            <span className="text-xs font-semibold text-[#2A604F] dark:text-[#5DC4A1]">
              1&ndash;2 Business Day Review
            </span>
          </div>
        )}

        {!submission ? (
          <div className="mt-5 rounded-2xl border border-[#E5E2DC] bg-white p-6 sm:p-8 dark:border-[#2B323D] dark:bg-[#1A1F27]">
            {availableDoors.length === 0 ? (
              <div className="py-6 text-center">
                <p className="font-display text-lg font-bold text-[#181C20] dark:text-[#F3F1EC]">
                  All 8 Doors Are Currently Leased
                </p>
                <p className="mt-2 text-sm text-[#57606A] dark:text-[#A0A8B3]">
                  Please email{' '}
                  <a
                    href={`mailto:${LEASING_EMAIL}`}
                    className="font-semibold text-[#B85D3B] underline dark:text-[#E08A68]"
                  >
                    {LEASING_EMAIL}
                  </a>{' '}
                  to join our upcoming availability waitlist.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <span className="block text-xs font-semibold tracking-wide text-[#57606A] uppercase dark:text-[#A0A8B3]">
                    Quick-Pick an Available Door
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {availableDoors.map((door) => {
                      const isActive = activeDoor?.id === door.id;
                      return (
                        <button
                          key={door.id}
                          type="button"
                          onClick={() => onSelectUnit(door.id)}
                          className={`rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                            isActive
                              ? 'border-[#B85D3B] bg-[#B85D3B] text-white dark:border-[#C66B49] dark:bg-[#C66B49]'
                              : 'border-[#E5E2DC] bg-[#FAF9F6] text-[#181C20] hover:border-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68]'
                          }`}
                        >
                          {door.id} ({door.floor === 'upstairs' ? 'Upstairs' : 'Downstairs'})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-200"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="unit-select"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Preferred Available Apartment Door *
                      </label>
                      <select
                        id="unit-select"
                        value={activeDoor?.id || ''}
                        onChange={(e) => onSelectUnit(e.target.value)}
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      >
                        {availableDoors.map((door) => (
                          <option key={door.id} value={door.id}>
                            {door.id} &mdash;{' '}
                            {door.floor === 'upstairs'
                              ? 'Upstairs (2nd Floor'
                              : 'Downstairs (1st Floor'}{' '}
                            &bull; $1,995/mo + fees)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="full-name"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Primary Applicant Full Legal Name *
                      </label>
                      <input
                        id="full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Jane Doe"
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="applicant-age"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Primary Applicant Age *
                      </label>
                      <input
                        id="applicant-age"
                        type="number"
                        min={18}
                        max={120}
                        required
                        value={applicantAge}
                        onChange={(e) => setApplicantAge(e.target.value)}
                        placeholder="e.g., 29"
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane@example.com"
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(602) 555-0199"
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="move-in"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Desired Move-In Date *
                      </label>
                      <input
                        id="move-in"
                        type="date"
                        required
                        value={moveInDate}
                        onChange={(e) => setMoveInDate(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="occupants"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Total Number of Occupants *
                      </label>
                      <select
                        id="occupants"
                        required
                        value={occupants}
                        onChange={(e) => setOccupants(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      >
                        <option value="1 Occupant">1 Occupant</option>
                        <option value="2 Occupants">2 Occupants</option>
                        <option value="3 Occupants">3 Occupants</option>
                        <option value="4 Occupants">4 Occupants</option>
                        <option value="5+ Occupants">5+ Occupants</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="co-applicants"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Names &amp; Ages of All Other Occupants (Required &mdash; Anyone 18+ Must Be on Lease) *
                      </label>
                      <textarea
                        id="co-applicants"
                        rows={2}
                        required
                        value={coApplicants}
                        onChange={(e) => setCoApplicants(e.target.value)}
                        placeholder="List every additional occupant's full name and age (e.g., John Doe - Age 31, Emma Doe - Age 7). Write 'None' if applying solo."
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="income"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Combined Monthly Household Income *
                      </label>
                      <input
                        id="income"
                        type="text"
                        required
                        value={income}
                        onChange={(e) => setIncome(e.target.value)}
                        placeholder="e.g., $6,800 / month"
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="employer"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Current Employer / Occupation *
                      </label>
                      <input
                        id="employer"
                        type="text"
                        required
                        value={employer}
                        onChange={(e) => setEmployer(e.target.value)}
                        placeholder="e.g., HonorHealth / RN"
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="notes"
                        className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                      >
                        Additional Notes or Questions
                      </label>
                      <textarea
                        id="notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Preferred tour times, questions about the $1,995 base rent + $105 monthly fees ($2,100 total), or lease term preferences..."
                        className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] placeholder:text-[#8A939E] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:placeholder:text-[#6E7781] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DC] pt-5 dark:border-[#2B323D]">
                    <p className="text-xs text-[#57606A] dark:text-[#A0A8B3]">
                      Sent to <strong className="text-[#181C20] dark:text-[#F3F1EC]">{LEASING_EMAIL}</strong> &middot; No pets permitted &middot; All 18+ adults on lease
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-lg bg-[#B85D3B] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#9E4C2E] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:bg-[#C66B49] dark:hover:bg-[#B25A39]"
                    >
                      {submitting
                        ? 'Submitting Application...'
                        : `Submit Application to ${LEASING_EMAIL}`}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border-2 border-[#2A604F] bg-white p-6 sm:p-8 dark:border-[#5DC4A1] dark:bg-[#1A1F27]">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2A604F] text-white dark:bg-[#5DC4A1] dark:text-[#111418]">
                <Check className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#2A604F] uppercase dark:text-[#5DC4A1]">
                  Application Recorded &middot; Reference{' '}
                  <span className="font-mono-tabular">{submission.applicationId}</span>
                </p>
                <h3 className="mt-1 font-display text-xl font-extrabold text-[#181C20] dark:text-[#F3F1EC]">
                  Application Received for {activeDoor?.id || 'Your Selected Unit'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                  Thank you, <strong className="text-[#181C20] dark:text-[#F3F1EC]">{fullName}</strong>. Your application is securely recorded in our leasing system and routed to{' '}
                  <strong className="text-[#181C20] dark:text-[#F3F1EC]">{submission.leasingEmail}</strong>. Our leasing team will review it and reach out within <strong>1&ndash;2 business days</strong>.
                </p>
                <p className="mt-2 text-xs text-[#57606A] dark:text-[#A0A8B3]">
                  Delivery status: {submission.deliveryNote}
                </p>
              </div>
            </div>

            <pre className="font-mono-tabular mt-5 overflow-x-auto rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] p-4 text-xs leading-relaxed whitespace-pre-wrap text-[#181C20] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC]">
              {submission.summary}
            </pre>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copied ? 'Copied Summary' : 'Copy Copy for Your Records'}
              </button>

              <a
                href={submission.gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-semibold text-[#57606A] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#181C20] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#A0A8B3] dark:hover:border-[#E08A68] dark:hover:text-[#F3F1EC]"
              >
                Optional: Open Copy in Gmail
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="ml-auto rounded-lg bg-[#181C20] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#2A3037] dark:bg-[#F3F1EC] dark:text-[#181C20] dark:hover:bg-white"
              >
                Submit Another Application
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
