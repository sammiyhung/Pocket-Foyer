import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Download,
  HelpCircle,
  Lock,
  Mail,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { ConfirmDialog } from '../../components/ui/Modal';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { isValidEmail } from '../../services/platformService';

export const DashboardProfilePage: React.FC = () => {
  const { currentUser, updateProfile, pushToast } = usePlatform();
  const [name, setName] = useState(currentUser?.name || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || '');
  const [error, setError] = useState('');

  if (!currentUser) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast('error', 'Avatar image must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Creator Profile</h1>
        <p className="text-sm text-[#5C5768]">Information shown across your studio workspace and custom briefs.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) {
            setError('Display name cannot be empty.');
            return;
          }
          setError('');
          updateProfile({
            name: name.trim(),
            company: company.trim(),
            bio: bio.trim(),
            avatarUrl: avatarUrl || undefined,
          });
        }}
        className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#181522]/10">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={currentUser.name}
                className="w-14 h-14 rounded-full object-cover border border-[#181522]/15"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#181522] text-[#DDF44A] flex items-center justify-center font-display text-xl font-semibold">
                {currentUser.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-display text-lg font-semibold text-[#181522]">{currentUser.name}</p>
              <p className="text-xs text-[#5C5768]">
                {currentUser.email} · {currentUser.emailVerified ? 'Verified Email' : 'Pending Verification'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-xs font-semibold cursor-pointer hover:bg-[#F3F1EE]">
              Upload Photo
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl('')}
                className="px-2.5 py-1.5 rounded-lg text-xs text-[#DC2626] hover:bg-red-50"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Full Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Studio / Organization</label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Optional"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Short Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell collaborators what you create..."
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
        {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#39216F]"
        >
          <User className="w-4 h-4" /> Save Profile
        </button>
      </form>
    </div>
  );
};

export const DashboardBillingPage: React.FC = () => {
  const { currentUser, state, submitBankPayment, pushToast } = usePlatform();
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');
  const [referenceCode, setReferenceCode] = useState('');
  const [proofName, setProofName] = useState('');
  const [notes, setNotes] = useState('');

  if (!currentUser) return null;

  const userProjects = state.projects.filter((p) => p.ownerId === currentUser.id);
  const myPayments = state.payments.filter((p) => p.userId === currentUser.id);
  const price = cycle === 'annual' ? state.settings.proAnnualPrice : state.settings.proMonthlyPrice;

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceCode.trim()) {
      pushToast('error', 'Enter a transfer reference code');
      return;
    }
    submitBankPayment('pro', cycle, referenceCode, proofName || 'demo-receipt.pdf', notes);
    setReferenceCode('');
    setNotes('');
    pushToast(
      'success',
      'Payment reference submitted',
      'Sign in as Admin (/admin/payments) to test approving this upgrade.'
    );
  };

  const handleDownloadDemoInvoice = (paymentId: string, ref: string, amount: string) => {
    const content = `POCKET FOYER DEMONSTRATION INVOICE\nInvoice ID: ${paymentId}\nAccount: ${currentUser.name} (${currentUser.email})\nReference: ${ref}\nAmount: ${amount}\nNote: Simulated prototype billing record — no real financial transaction occurred.\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocket-foyer-demo-invoice-${ref}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Plans & Billing</h1>
        <p className="text-sm text-[#5C5768]">
          Simulated upgrade workflow. Submit a demonstration bank transfer reference and approve it in the Admin Console.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#181522] foyer-ambient-dark foyer-grid-dark text-[#FCFBF7] rounded-xl p-6 space-y-4 relative overflow-hidden border border-white/10">
          <ArchitecturalCornerMarks tone="light" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#DDF44A]">Current Plan</span>
            <CreditCard className="w-5 h-5 text-[#DDF44A]" />
          </div>
          <h2 className="font-display text-3xl font-semibold capitalize relative z-10">{currentUser.plan} Studio</h2>
          <p className="text-sm text-[#FCFBF7]/80 relative z-10 leading-relaxed">
            {currentUser.plan === 'pro'
              ? 'Pro templates, Visual Builder, unlimited experiences, and custom domain preview unlocked.'
              : `Free starter includes up to ${state.settings.freeProjectLimit} active experiences and core templates.`}
          </p>
          <div className="pt-3 border-t border-white/10 text-xs text-[#FCFBF7]/85 flex justify-between relative z-10">
            <span>Workspace Projects Used</span>
            <span className="font-mono-tabular font-semibold">
              {userProjects.length} / {currentUser.plan === 'pro' ? 'Unlimited' : state.settings.freeProjectLimit}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmitTransfer} className="bg-white rounded-xl border border-[#181522]/12 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#181522]">
              Upgrade to Pro (Demo Bank Transfer)
            </h2>
            <span className="text-sm font-semibold text-[#6842D9] shrink-0">${price} (Demo)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FCFBF7] border border-[#181522]/10 text-xs space-y-1">
            <p className="font-semibold text-[#181522]">{state.settings.bankDetailsDemoLabel}</p>
            <p className="text-[#4A4656]">Account Name: {state.settings.bankAccountDemoName}</p>
            <p className="font-mono text-[#6842D9] break-all">Account No: {state.settings.bankAccountDemoNumber}</p>
          </div>

          <div className="flex gap-2">
            {(['monthly', 'annual'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCycle(c)}
                className={`flex-1 min-h-[40px] py-2 rounded-lg text-xs font-semibold capitalize border ${
                  cycle === c
                    ? 'bg-[#F0EBFF] border-[#6842D9] text-[#39216F]'
                    : 'bg-white border-[#181522]/15 text-[#5C5768]'
                }`}
              >
                {c} (${c === 'annual' ? state.settings.proAnnualPrice : state.settings.proMonthlyPrice})
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Bank Transfer Reference Code</label>
            <input
              type="text"
              required
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              placeholder="e.g. TRX-2026-9941"
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Proof File (optional demo attachment)</label>
            <input
              type="file"
              onChange={(e) => setProofName(e.target.files?.[0]?.name || '')}
              className="w-full max-w-full text-xs text-[#5C5768] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#F0EBFF] file:text-[#39216F] file:font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note for reviewer"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>

          <button
            type="submit"
            disabled={currentUser.plan === 'pro'}
            className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] disabled:opacity-50"
          >
            {currentUser.plan === 'pro' ? 'Already on Pro Plan' : 'Submit Transfer Reference'}
          </button>
        </form>
      </div>

      {/* Billing History */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#181522]">Payment Submission History</h2>
        {myPayments.length === 0 ? (
          <p className="text-sm text-[#5C5768]">No payment submissions yet.</p>
        ) : (
          <>
            <div className="sm:hidden divide-y divide-[#181522]/10">
              {myPayments.map((pay) => (
                <div key={pay.id} className="py-3.5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-semibold text-[#181522] break-all">{pay.referenceCode}</span>
                    <span className="capitalize font-semibold text-[#6842D9] shrink-0">{pay.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#5C5768]">
                    <span className="capitalize">{pay.targetPlan} · {pay.billingCycle} · {pay.amountDisplay}</span>
                    <button
                      type="button"
                      onClick={() => handleDownloadDemoInvoice(pay.id, pay.referenceCode, pay.amountDisplay)}
                      className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                    >
                      <Download className="w-3 h-3" /> Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                    <th className="py-2.5 font-medium">Reference</th>
                    <th className="py-2.5 font-medium">Plan & Cycle</th>
                    <th className="py-2.5 font-medium">Amount</th>
                    <th className="py-2.5 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#181522]/10">
                  {myPayments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="py-3 font-mono font-semibold text-[#181522]">{pay.referenceCode}</td>
                      <td className="py-3 capitalize">
                        {pay.targetPlan} · {pay.billingCycle}
                      </td>
                      <td className="py-3">{pay.amountDisplay}</td>
                      <td className="py-3 capitalize font-semibold text-[#6842D9]">{pay.status}</td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDownloadDemoInvoice(pay.id, pay.referenceCode, pay.amountDisplay)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#181522]/15 hover:bg-[#F3F1EE]"
                        >
                          <Download className="w-3 h-3" /> Demo Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const DashboardSettingsPage: React.FC = () => {
  const {
    currentUser,
    reducedMotion,
    setReducedMotion,
    requestEmailChange,
    changePassword,
    updateProfile,
    sendSimulatedEmail,
    setInboxOpen,
    resetDemonstrationData,
    deleteCurrentAccount,
    pushToast,
  } = usePlatform();
  const navigate = useNavigate();

  const [newEmail, setNewEmail] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [currPass, setCurrPass] = useState('');
  const [nextPass, setNextPass] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Settings & Security</h1>
        <p className="text-sm text-[#5C5768]">
          Account security, notification preferences, and local demonstration data controls.
        </p>
      </div>

      {/* Email Verification & Change */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#6842D9]" />
            <h2 className="font-display text-base font-semibold text-[#181522]">Email Address</h2>
          </div>
          {currentUser.emailVerified ? (
            <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                sendSimulatedEmail(currentUser.email, 'account_verification');
                setInboxOpen(true);
                pushToast('info', 'Verification email sent to Demo Inbox');
              }}
              className="text-xs font-semibold text-[#6842D9] hover:underline"
            >
              Send Verification Link →
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isValidEmail(newEmail)) {
              pushToast('error', 'Enter a valid email address');
              return;
            }
            const res = requestEmailChange(newEmail);
            if (!res.ok) pushToast('error', 'Could not update email', res.error);
            else {
              setNewEmail('');
              pushToast('success', 'Confirmation email dispatched to Demo Inbox');
            }
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder={`Current: ${currentUser.email}`}
            className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
          <button
            type="submit"
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#181522] text-white text-xs font-semibold shrink-0"
          >
            Request Email Change
          </button>
        </form>
      </div>

      {/* Password Update */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (nextPass.length < 6) {
            pushToast('error', 'Password must be at least 6 characters');
            return;
          }
          const res = changePassword(currPass, nextPass);
          if (!res.ok) pushToast('error', 'Password update failed', res.error);
          else {
            setCurrPass('');
            setNextPass('');
            pushToast('success', 'Password updated');
          }
        }}
        className="bg-white rounded-xl border border-[#181522]/10 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#6842D9]" />
          <h2 className="font-display text-base font-semibold text-[#181522]">Change Password</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="password"
            value={currPass}
            onChange={(e) => setCurrPass(e.target.value)}
            placeholder="Current password"
            className="px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
          <input
            type="password"
            value={nextPass}
            onChange={(e) => setNextPass(e.target.value)}
            placeholder="New password (6+ chars)"
            className="px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
          >
            Update Password
          </button>
          <button
            type="button"
            onClick={() => {
              sendSimulatedEmail(currentUser.email, 'reauthentication');
              setInboxOpen(true);
              pushToast('info', 'Reauthentication notice dispatched to Demo Inbox');
            }}
            className="text-xs text-[#6842D9] hover:underline inline-flex items-center gap-1"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Test Reauthentication Email
          </button>
        </div>
      </form>

      {/* Interface & Reduced Motion Preferences */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-[#181522]">Workspace Preferences & Collaborators</h2>
        <label className="flex items-center justify-between py-2 border-b border-[#181522]/10 text-sm cursor-pointer">
          <div>
            <span>Reduce Studio Motion</span>
            <p className="text-xs text-[#5C5768]">Minimizes entrance transitions and animated reveals across previews</p>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => {
              setReducedMotion(e.target.checked);
              pushToast('info', e.target.checked ? 'Reduced motion enabled' : 'Standard motion restored');
            }}
            className="w-4 h-4 accent-[#6842D9]"
          />
        </label>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isValidEmail(inviteEmail)) {
              pushToast('error', 'Enter a valid email address to invite');
              return;
            }
            sendSimulatedEmail(inviteEmail.trim(), 'account_invitation', { name: currentUser.name });
            setInviteEmail('');
            setInboxOpen(true);
            pushToast('success', 'Workspace invitation sent to Demo Email Inbox');
          }}
          className="pt-2 space-y-2"
        >
          <label className="block text-xs font-medium text-[#181522]">
            Invite Collaborator (Demo Email Invitation Workflow)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="collaborator@studio.com"
              className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 rounded-lg border border-[#181522]/15 bg-white text-xs font-semibold hover:border-[#6842D9] shrink-0"
            >
              Send Invitation
            </button>
          </div>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-3">
        <h2 className="font-display text-base font-semibold text-[#181522]">Notification Preferences</h2>
        {(
          [
            ['registrations', 'Guest RSVP & registration alerts'],
            ['billing', 'Billing & plan verification updates'],
            ['supportReplies', 'Custom design & support replies'],
            ['productUpdates', 'New template releases'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center justify-between py-2 border-b border-[#181522]/10 last:border-b-0 text-sm cursor-pointer">
            <span>{label}</span>
            <input
              type="checkbox"
              checked={currentUser.notificationPrefs[key]}
              onChange={(e) =>
                updateProfile({
                  notificationPrefs: { ...currentUser.notificationPrefs, [key]: e.target.checked },
                })
              }
              className="w-4 h-4 accent-[#6842D9]"
            />
          </label>
        ))}
      </div>

      {/* Reset Demo Data & Danger Zone */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-[#181522]">Prototype Controls</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#FCFBF7] border border-[#181522]/10">
          <div>
            <p className="text-sm font-semibold text-[#181522]">Reset Demonstration Data</p>
            <p className="text-xs text-[#5C5768]">
              Clears IndexedDB/local edits and restores all 24 templates, seed accounts, and sample microsites.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="px-4 py-2 rounded-lg border border-[#181522]/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Data
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-red-50/60 border border-red-200">
          <div>
            <p className="text-sm font-semibold text-[#DC2626]">Delete Account</p>
            <p className="text-xs text-[#5C5768]">Removes your current demonstration user and projects from local storage.</p>
          </div>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Account
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={async () => {
          await resetDemonstrationData();
          navigate('/');
        }}
        title="Reset All Demonstration Data?"
        message="This restores the entire platform to its initial seed state and signs you out."
        confirmLabel="Reset Everything"
        destructive
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteCurrentAccount();
          navigate('/');
        }}
        title="Delete This Demonstration Account?"
        message="Your projects and account profile will be cleared from this browser session."
        confirmLabel="Delete Account"
        destructive
      />
    </div>
  );
};

export const DashboardHelpPage: React.FC = () => {
  const { currentUser, state, submitSupportTicket, updateSupportTicket, pushToast } = usePlatform();
  const [category, setCategory] = useState<'Technical Support' | 'Billing & Plans' | 'General Enquiry'>('Technical Support');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [replies, setReplies] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const myTickets = state.supportTickets.filter(
    (t) => t.userId === currentUser.id || t.email.toLowerCase() === currentUser.email.toLowerCase()
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      pushToast('error', 'Please enter a subject and details');
      return;
    }
    submitSupportTicket({
      userId: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      category,
      subject: subject.trim(),
      description: description.trim(),
      attachmentNames: attachments,
    });
    setSubject('');
    setDescription('');
    setAttachments([]);
    pushToast('success', 'Support ticket opened');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Help & Support</h1>
        <p className="text-sm text-[#5C5768]">Open a support ticket or follow existing replies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#181522]">Open New Ticket</h2>
          <CustomSelect
            label="Category"
            value={category}
            onChange={(v) => setCategory(v as any)}
            options={[
              { value: 'Technical Support', label: 'Technical Support' },
              { value: 'Billing & Plans', label: 'Billing & Plans' },
              { value: 'General Enquiry', label: 'General Enquiry' },
            ]}
          />
          <div>
            <label className="block text-xs font-medium mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your question"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Details</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Attachments (optional)</label>
            <input
              type="file"
              multiple
              onChange={(e) => setAttachments(Array.from(e.target.files || []).map((f) => f.name))}
              className="block w-full text-xs text-[#5C5768]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <HelpCircle className="w-4 h-4" /> Submit Ticket
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#181522]">Your Tickets ({myTickets.length})</h2>
          {myTickets.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#181522]/10 p-8 text-center text-sm text-[#5C5768]">
              No open support tickets.
            </div>
          ) : (
            myTickets.map((tkt) => (
              <div key={tkt.id} className="bg-white rounded-xl border border-[#181522]/10 p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono text-[#6842D9]">
                      {tkt.status} · {tkt.category}
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#181522]">{tkt.subject}</h3>
                  </div>
                </div>
                <div className="space-y-1.5 bg-[#FCFBF7] p-3 rounded-lg text-xs">
                  {tkt.messages.map((m) => (
                    <p key={m.id}>
                      <span className="font-semibold text-[#181522]">{m.senderName}:</span> {m.body}
                    </p>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={replies[tkt.id] || ''}
                    onChange={(e) => setReplies((prev) => ({ ...prev, [tkt.id]: e.target.value }))}
                    placeholder="Add reply..."
                    className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = (replies[tkt.id] || '').trim();
                      if (!val) return;
                      updateSupportTicket(tkt.id, {}, val, 'customer');
                      setReplies((prev) => ({ ...prev, [tkt.id]: '' }));
                    }}
                    className="w-full sm:w-auto min-h-[38px] px-3 py-1.5 rounded-lg bg-[#181522] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0"
                  >
                    <Send className="w-3 h-3" /> Send
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
