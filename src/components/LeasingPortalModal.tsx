import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Download, Lock, RefreshCw, Send, X } from 'lucide-react';
import type {
  AdminStatus,
  ApplicationStatus,
  DoorUnit,
  RentalApplication,
} from '../types.ts';

interface LeasingPortalModalProps {
  open: boolean;
  onClose: () => void;
  onUnitsUpdated: (units: DoorUnit[]) => void;
}

export function LeasingPortalModal({
  open,
  onClose,
  onUnitsUpdated,
}: LeasingPortalModalProps) {
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [staticHostingMode, setStaticHostingMode] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [applications, setApplications] = useState<RentalApplication[]>([]);
  const [units, setUnits] = useState<DoorUnit[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = (await res.json()) as AdminStatus;
        setAdminStatus(data);
        setStaticHostingMode(false);
      } else {
        setStaticHostingMode(true);
      }
    } catch {
      setStaticHostingMode(true);
    }
  }, []);

  const loadPortalData = useCallback(
    async (authToken: string) => {
      setLoadingData(true);
      try {
        const res = await fetch('/api/admin/applications', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as {
            applications: RentalApplication[];
            units: DoorUnit[];
            emailTransport: AdminStatus['emailTransport'];
            leasingEmail: string;
          };
          setApplications(data.applications);
          setUnits(data.units);
          onUnitsUpdated(data.units);
        }
      } finally {
        setLoadingData(false);
      }
    },
    [onUnitsUpdated]
  );

  useEffect(() => {
    if (!open) return;
    void loadStatus();
    if (token) {
      void loadPortalData(token);
    }
  }, [open, token, loadStatus, loadPortalData]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    if (adminStatus?.needsSetup) {
      if (passcode.length < 8) {
        setAuthError('Passcode must be at least 8 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = adminStatus?.needsSetup
        ? '/api/admin/setup'
        : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
      await loadStatus();
    } catch {
      setAuthError('Unable to reach the server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateStatus = async (appId: string, status: ApplicationStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/applications/${encodeURIComponent(appId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { application: RentalApplication };
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? data.application : a))
      );
    }
  };

  const handleResendEmail = async (appId: string) => {
    if (!token) return;
    setActionMsg(`Retrying email delivery for ${appId}...`);
    const res = await fetch(
      `/api/admin/applications/${encodeURIComponent(appId)}/resend`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { application: RentalApplication };
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? data.application : a))
      );
      setActionMsg(data.application.deliveryNote);
    } else {
      setActionMsg('Unable to resend email.');
    }
  };

  const handleToggleUnit = async (unit: DoorUnit) => {
    if (!token) return;
    const res = await fetch(`/api/admin/units/${encodeURIComponent(unit.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ available: !unit.available }),
    });
    if (res.ok) {
      const data = (await res.json()) as { unit: DoorUnit };
      const updatedList = units.map((u) => (u.id === unit.id ? data.unit : u));
      setUnits(updatedList);
      onUnitsUpdated(updatedList);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Reference ID',
      'Submitted At',
      'Review Status',
      'Email Delivery',
      'Selected Unit',
      'Applicant Name',
      'Age',
      'Email',
      'Phone',
      'Desired Move-In',
      'Occupants',
      'Other Occupants',
      'Monthly Income',
      'Employer',
      'Notes',
    ];
    const escapeCsv = (val: string | number) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = applications.map((a) =>
      [
        a.id,
        a.createdAt,
        a.status,
        a.deliveryStatus,
        a.selectedUnit,
        a.primaryApplicantName,
        a.primaryApplicantAge,
        a.emailAddress,
        a.phoneNumber,
        a.desiredMoveInDate,
        a.numberOfOccupants,
        a.allOccupantsNamesAndAges,
        a.monthlyHouseholdIncome,
        a.employerOccupation,
        a.additionalNotes,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `loft22-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Loft22 Leasing Manager Portal"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C20]/80 p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E5E2DC] bg-[#FAF9F6] dark:border-[#2B323D] dark:bg-[#111418]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E2DC] bg-white px-6 py-4 dark:border-[#2B323D] dark:bg-[#1A1F27]">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#B85D3B] dark:text-[#E08A68]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-[#181C20] dark:text-[#F3F1EC]">
                Loft22 Leasing Manager Portal
              </h2>
              <p className="text-xs text-[#57606A] dark:text-[#A0A8B3]">
                {adminStatus
                  ? `Destination: ${adminStatus.leasingEmail} · Delivery mode: ${
                      adminStatus.emailTransport === 'smtp'
                        ? 'Direct SMTP'
                        : adminStatus.emailTransport === 'resend'
                          ? 'Resend API'
                          : 'Server Relay + Stored Backup'
                    }`
                  : 'Loading configuration...'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Leasing Portal"
            className="rounded-lg border border-[#E5E2DC] bg-white p-2 text-[#57606A] hover:text-[#181C20] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#A0A8B3] dark:hover:text-[#F3F1EC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {staticHostingMode ? (
            <div className="mx-auto max-w-lg rounded-xl border border-[#E5E2DC] bg-white p-6 dark:border-[#2B323D] dark:bg-[#1A1F27]">
              <h3 className="font-display text-lg font-bold text-[#181C20] dark:text-[#F3F1EC]">
                Managed via Netlify Forms
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                This site is running in static mode on Netlify—no server or secret environment variables are needed. Every submitted rental application is saved in your{' '}
                <strong className="text-[#181C20] dark:text-[#F3F1EC]">Netlify Dashboard &rarr; Forms &rarr; rental-application</strong>, where you can view submissions, download CSVs, and enable instant email notifications to{' '}
                <strong className="text-[#181C20] dark:text-[#F3F1EC]">Loft22apartments@gmail.com</strong>.
              </p>
            </div>
          ) : !token ? (
            <div className="mx-auto max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6 dark:border-[#2B323D] dark:bg-[#1A1F27]">
              <h3 className="font-display text-lg font-bold text-[#181C20] dark:text-[#F3F1EC]">
                {adminStatus?.needsSetup
                  ? 'Claim Your Leasing Portal Passcode'
                  : 'Sign In to Leasing Portal'}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                {adminStatus?.needsSetup
                  ? 'Set an initial manager passcode (8+ characters) to protect submitted tenant applications and unit availability controls.'
                  : 'Enter your manager passcode to review applications, resend emails to Loft22apartments@gmail.com, or update open doors.'}
              </p>

              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                {authError && (
                  <div className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900 dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-200">
                    {authError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="portal-passcode"
                    className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                  >
                    Manager Passcode
                  </label>
                  <input
                    id="portal-passcode"
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode"
                    className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                  />
                </div>

                {adminStatus?.needsSetup && (
                  <div>
                    <label
                      htmlFor="portal-confirm-passcode"
                      className="block text-xs font-semibold text-[#181C20] dark:text-[#F3F1EC]"
                    >
                      Confirm Passcode
                    </label>
                    <input
                      id="portal-confirm-passcode"
                      type="password"
                      required
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      placeholder="Re-enter passcode"
                      className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#181C20] focus:border-[#B85D3B] focus:bg-white focus:outline-none dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:focus:border-[#E08A68] dark:focus:bg-[#161B22]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-lg bg-[#B85D3B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9E4C2E] disabled:opacity-60 dark:bg-[#C66B49] dark:hover:bg-[#B25A39]"
                >
                  {authLoading
                    ? 'Verifying...'
                    : adminStatus?.needsSetup
                      ? 'Save Passcode & Open Portal'
                      : 'Sign In'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {adminStatus?.emailTransport === 'relay' && (
                <div className="rounded-xl border border-[#E5E2DC] bg-white p-4 text-xs leading-relaxed text-[#57606A] dark:border-[#2B323D] dark:bg-[#1A1F27] dark:text-[#A0A8B3]">
                  <strong className="font-semibold text-[#181C20] dark:text-[#F3F1EC]">
                    Email Delivery Tip:
                  </strong>{' '}
                  All applications are automatically saved here and relayed server-to-server to{' '}
                  <strong className="text-[#181C20] dark:text-[#F3F1EC]">{adminStatus.leasingEmail}</strong>. For guaranteed instant Gmail inbox delivery without third-party activation, set{' '}
                  <span className="font-mono-tabular">SMTP_HOST=smtp.gmail.com</span>,{' '}
                  <span className="font-mono-tabular">SMTP_USER=Loft22apartments@gmail.com</span>, and a Gmail App Password in{' '}
                  <span className="font-mono-tabular">SMTP_PASS</span> in Settings &rarr; Secrets.
                </div>
              )}

              {actionMsg && (
                <div className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-medium text-[#181C20] dark:border-[#2B323D] dark:bg-[#1A1F27] dark:text-[#F3F1EC]">
                  {actionMsg}
                </div>
              )}

              {/* Unit Availability Controls */}
              <div className="rounded-xl border border-[#E5E2DC] bg-white p-5 dark:border-[#2B323D] dark:bg-[#1A1F27]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#181C20] dark:text-[#F3F1EC]">
                    Manage 8-Door Availability
                  </h3>
                  <span className="text-xs text-[#57606A] dark:text-[#A0A8B3]">
                    Click any door to toggle Move-In Ready / Unavailable
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                  {units.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => void handleToggleUnit(u)}
                      className={`rounded-lg border px-3 py-2 text-left transition-colors duration-150 ${
                        u.available
                          ? 'border-[#2A604F]/40 bg-[#EBF3F0] text-[#181C20] dark:border-[#5DC4A1]/40 dark:bg-[#1A2E27] dark:text-[#F3F1EC]'
                          : 'border-[#E5E2DC] bg-[#F3F1EC] text-[#57606A] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#8A939E]'
                      }`}
                    >
                      <span className="block text-xs font-bold">{u.id}</span>
                      <span
                        className={`block text-[11px] font-semibold ${
                          u.available
                            ? 'text-[#2A604F] dark:text-[#5DC4A1]'
                            : 'text-[#57606A] dark:text-[#8A939E]'
                        }`}
                      >
                        {u.available ? 'Open' : 'Leased'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Applications List */}
              <div className="rounded-xl border border-[#E5E2DC] bg-white p-5 dark:border-[#2B323D] dark:bg-[#1A1F27]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#181C20] dark:text-[#F3F1EC]">
                      Submitted Rental Applications ({applications.length})
                    </h3>
                    <p className="text-xs text-[#57606A] dark:text-[#A0A8B3]">
                      Every submission is stored here immediately upon form submit
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void loadPortalData(token)}
                      disabled={loadingData}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#181C20] hover:border-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadCsv}
                      disabled={applications.length === 0}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#181C20] hover:border-[#B85D3B] disabled:opacity-50 dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download CSV
                    </button>
                  </div>
                </div>

                {applications.length === 0 ? (
                  <p className="mt-6 border-t border-[#E5E2DC] pt-6 text-center text-sm text-[#57606A] dark:border-[#2B323D] dark:text-[#A0A8B3]">
                    No applications have been submitted yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-[#E5E2DC] border-t border-[#E5E2DC] dark:divide-[#2B323D] dark:border-[#2B323D]">
                    {applications.map((appItem) => (
                      <div key={appItem.id} className="py-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57606A] dark:text-[#A0A8B3]">
                              <span className="font-mono-tabular font-semibold text-[#181C20] dark:text-[#F3F1EC]">
                                {appItem.id}
                              </span>
                              <span aria-hidden="true">&middot;</span>
                              <span className="font-semibold text-[#B85D3B] dark:text-[#E08A68]">
                                {appItem.selectedUnit}
                              </span>
                              <span aria-hidden="true">&middot;</span>
                              <span>
                                {new Date(appItem.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <h4 className="mt-1 font-display text-base font-bold text-[#181C20] dark:text-[#F3F1EC]">
                              {appItem.primaryApplicantName} (Age{' '}
                              {appItem.primaryApplicantAge})
                            </h4>
                            <p className="mt-0.5 text-xs text-[#57606A] dark:text-[#A0A8B3]">
                              {appItem.emailAddress} &middot; {appItem.phoneNumber}{' '}
                              &middot; Move-in: {appItem.desiredMoveInDate}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Review status for ${appItem.primaryApplicantName}`}
                              value={appItem.status}
                              onChange={(e) =>
                                void handleUpdateStatus(
                                  appItem.id,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold text-[#181C20] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC]"
                            >
                              <option value="new">New</option>
                              <option value="reviewing">Reviewing</option>
                              <option value="approved">Approved</option>
                              <option value="declined">Declined</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => void handleResendEmail(appItem.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#181C20] hover:border-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68]"
                            >
                              <Send className="h-3 w-3" aria-hidden="true" />
                              Resend Email
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-[#FAF9F6] p-3 text-xs sm:grid-cols-3 dark:bg-[#111418]">
                          <div>
                            <span className="font-semibold text-[#57606A] dark:text-[#A0A8B3]">
                              Occupants:
                            </span>{' '}
                            <span className="text-[#181C20] dark:text-[#F3F1EC]">
                              {appItem.numberOfOccupants} ({appItem.allOccupantsNamesAndAges})
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#57606A] dark:text-[#A0A8B3]">
                              Income &amp; Work:
                            </span>{' '}
                            <span className="text-[#181C20] dark:text-[#F3F1EC]">
                              {appItem.monthlyHouseholdIncome} &middot;{' '}
                              {appItem.employerOccupation}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#57606A] dark:text-[#A0A8B3]">
                              Email Delivery:
                            </span>{' '}
                            <span className="text-[#181C20] dark:text-[#F3F1EC]">
                              {appItem.deliveryNote}
                            </span>
                          </div>
                          {appItem.additionalNotes && (
                            <div className="sm:col-span-3">
                              <span className="font-semibold text-[#57606A] dark:text-[#A0A8B3]">
                                Notes:
                              </span>{' '}
                              <span className="text-[#181C20] dark:text-[#F3F1EC]">
                                {appItem.additionalNotes}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
