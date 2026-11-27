import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Mail, Send, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { FoyerMark } from './FoyerIcon';
import { SimulatedEmail } from '../../types';

const WORKFLOW_LABELS: Record<SimulatedEmail['workflow'], string> = {
  account_verification: 'Account Verification',
  account_invitation: 'New Account Invitation',
  magic_link: 'Magic Link Sign-In',
  password_recovery: 'Password Recovery',
  email_change: 'Email Address Change',
  reauthentication: 'Reauthentication',
};

export const EmailInboxDrawer: React.FC = () => {
  const { state, inboxOpen, setInboxOpen, sendSimulatedEmail, currentUser, pushToast } = usePlatform();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'preview'>('list');
  const navigate = useNavigate();

  useEffect(() => {
    if (!inboxOpen) return;
    if (!selectedId && state.simulatedEmails.length > 0) {
      setSelectedId(state.simulatedEmails[0].id);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInboxOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [inboxOpen, state.simulatedEmails, selectedId, setInboxOpen]);

  if (!inboxOpen) return null;

  const selected =
    state.simulatedEmails.find((e) => e.id === selectedId) || state.simulatedEmails[0] || null;

  const triggerTestWorkflow = (workflow: SimulatedEmail['workflow']) => {
    const recipient = currentUser?.email || 'amara@demo.pocketfoyer.app';
    const created = sendSimulatedEmail(recipient, workflow, {
      newEmail: workflow === 'email_change' ? 'amara.new@demo.pocketfoyer.app' : undefined,
    });
    setSelectedId(created.id);
    setMobilePane('preview');
    pushToast('info', 'Simulated email generated', `${WORKFLOW_LABELS[workflow]} delivered to Demo Inbox.`);
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-[#181522]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Demonstration Email Inbox"
      onClick={() => setInboxOpen(false)}
    >
      <div
        className="w-full max-w-3xl bg-[#FCFBF7] h-[100dvh] shadow-2xl border-l border-[#181522]/15 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#181522] foyer-ambient-dark text-[#FCFBF7] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="w-5 h-5 text-[#DDF44A] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-semibold truncate">
                Demonstration Email Inbox
              </h2>
              <p className="text-[11px] sm:text-xs text-[#FCFBF7]/70 truncate">
                Simulated verification, recovery & invitation delivery
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInboxOpen(false)}
            aria-label="Close email simulator"
            className="w-10 h-10 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick workflow simulator strip */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-[#F3F1EE] border-b border-[#181522]/10 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-xs font-medium text-[#5C5768] mr-1 whitespace-nowrap shrink-0">Simulate:</span>
          {(Object.keys(WORKFLOW_LABELS) as SimulatedEmail['workflow'][]).map((wf) => (
            <button
              key={wf}
              type="button"
              onClick={() => triggerTestWorkflow(wf)}
              className="px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md bg-white border border-[#181522]/15 hover:border-[#6842D9] hover:text-[#6842D9] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Send className="w-3 h-3" />
              {WORKFLOW_LABELS[wf]}
            </button>
          ))}
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
          {/* Message list */}
          <div
            className={`md:col-span-5 border-b md:border-b-0 md:border-r border-[#181522]/10 overflow-y-auto pf-scroll bg-white ${
              mobilePane === 'list' ? 'block' : 'hidden md:block'
            }`}
          >
            {state.simulatedEmails.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#5C5768]">
                No simulated emails yet. Trigger one above or request a password reset.
              </div>
            ) : (
              state.simulatedEmails.map((eml) => {
                const active = selected?.id === eml.id;
                return (
                  <button
                    key={eml.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(eml.id);
                      setMobilePane('preview');
                    }}
                    className={`w-full text-left px-4 py-3.5 border-b border-[#181522]/10 transition-colors ${
                      active ? 'bg-[#F0EBFF]/70' : 'hover:bg-[#F3F1EE]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5C5768] mb-1">
                      <span className="font-medium text-[#6842D9] truncate">{WORKFLOW_LABELS[eml.workflow]}</span>
                      <span className="shrink-0">{eml.used ? 'Used' : 'Active'}</span>
                    </div>
                    <p className="text-sm font-medium text-[#181522] line-clamp-1">{eml.subject}</p>
                    <p className="text-xs text-[#5C5768] mt-0.5 truncate">To: {eml.recipientEmail}</p>
                  </button>
                );
              })
            )}
          </div>

          {/* Branded email preview */}
          <div
            className={`md:col-span-7 overflow-y-auto pf-scroll p-4 sm:p-6 bg-[#F3F1EE] ${
              mobilePane === 'preview' ? 'block' : 'hidden md:block'
            }`}
          >
            <div className="md:hidden mb-3">
              <button
                type="button"
                onClick={() => setMobilePane('list')}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#181522]/15 text-xs font-semibold text-[#181522]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Inbox ({state.simulatedEmails.length})</span>
              </button>
            </div>
            {selected ? (
              <div className="bg-white border border-[#181522]/12 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#181522]/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <FoyerMark className="w-6 h-6" />
                    <span className="font-display font-semibold text-sm text-[#181522]">Pocket Foyer</span>
                  </div>
                  <span className="text-xs font-mono-tabular text-[#5C5768]">
                    {selected.used ? (
                      <span className="inline-flex items-center gap-1 text-[#16A34A]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Consumed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#6842D9]">
                        <Clock className="w-3.5 h-3.5" /> Single-use Token
                      </span>
                    )}
                  </span>
                </div>
                <div className="p-4 sm:p-6">
                  <p className="text-xs text-[#5C5768] break-all">
                    To: <span className="text-[#181522] font-medium">{selected.recipientEmail}</span>
                  </p>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#181522] mt-2">
                    {selected.subject}
                  </h3>
                  <div className="mt-4 space-y-3 text-sm text-[#4A4656] leading-relaxed">
                    {selected.bodyParagraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  <div className="mt-5 sm:mt-6 p-3.5 sm:p-4 rounded-xl bg-[#F3F1EE] border border-[#181522]/10">
                    <div className="text-xs text-[#5C5768] mb-1">Demonstration Token</div>
                    <div className="font-mono-tabular text-xs font-medium text-[#181522] break-all">
                      {selected.token}
                    </div>
                  </div>

                  <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setInboxOpen(false);
                        navigate(selected.actionPath);
                      }}
                      className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-sm font-medium hover:bg-[#39216F] transition-colors"
                    >
                      {selected.ctaLabel}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-[#5C5768] text-center py-12">Select an email to inspect.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
