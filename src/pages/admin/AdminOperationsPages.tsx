import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Check,
  ExternalLink,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { IMG } from '../../data/seedData';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { Modal } from '../../components/ui/Modal';
import { generateId, slugifyText } from '../../services/platformService';
import { BlogPost, FAQItem, HelpArticle, RequestStatus, ShowcaseEntry, TemplateCategory, TemplateStyleTag } from '../../types';

const STATUS_OPTIONS: RequestStatus[] = [
  'Received',
  'Under Review',
  'In Progress',
  'Awaiting Feedback',
  'Completed',
  'Closed',
];

export const AdminProjectsPage: React.FC = () => {
  const { state, saveProject, pushToast } = usePlatform();
  const [search, setSearch] = useState('');

  const filtered = state.projects.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Project Moderation</h1>
        <p className="text-sm text-[#5C5768]">Inspect all customer experiences and update publishing status.</p>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title or /m/slug..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 overflow-hidden">
        <div className="sm:hidden divide-y divide-[#181522]/10">
          {filtered.map((p) => {
            const owner = state.users.find((u) => u.id === p.ownerId);
            return (
              <div key={p.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#181522] truncate">{p.title}</p>
                    <p className="font-mono text-[#6842D9] truncate">/m/{p.slug}</p>
                  </div>
                  <span className="capitalize font-semibold text-[#181522] shrink-0">{p.status}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#5C5768]">
                  <span className="truncate">{owner?.name || 'Unknown'} · {p.analytics.views} views</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/m/${p.slug}`}
                      className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded border border-[#181522]/15 text-[#181522]"
                    >
                      View <ExternalLink className="w-3 h-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        const next = p.status === 'published' ? 'archived' : 'published';
                        saveProject({ ...p, status: next }, true);
                        pushToast('info', `Project ${next}`, p.title);
                      }}
                      className="px-3 min-h-[34px] rounded bg-[#181522] text-white font-semibold"
                    >
                      {p.status === 'published' ? 'Archive' : 'Publish'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                <th className="py-3 px-4 font-medium">Project</th>
                <th className="py-3 px-4 font-medium">Owner</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Views</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181522]/10">
              {filtered.map((p) => {
                const owner = state.users.find((u) => u.id === p.ownerId);
                return (
                  <tr key={p.id} className="hover:bg-[#FCFBF7]">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#181522]">{p.title}</p>
                      <p className="font-mono text-[#6842D9]">/m/{p.slug}</p>
                    </td>
                    <td className="py-3.5 px-4">{owner?.name || 'Unknown'}</td>
                    <td className="py-3.5 px-4 capitalize font-semibold">{p.status}</td>
                    <td className="py-3.5 px-4 tabular-nums">{p.analytics.views}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <Link
                        to={`/m/${p.slug}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#181522]/15"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          const next = p.status === 'published' ? 'archived' : 'published';
                          saveProject({ ...p, status: next }, true);
                          pushToast('info', `Project ${next}`, p.title);
                        }}
                        className="px-2.5 py-1 rounded bg-[#181522] text-white font-semibold"
                      >
                        {p.status === 'published' ? 'Archive' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AdminPaymentsPage: React.FC = () => {
  const { state, reviewPayment, pushToast } = usePlatform();
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Payment Confirmation Queue</h1>
        <p className="text-sm text-[#5C5768]">
          Verify demonstration bank transfer submissions. Approving unlocks the Pro Studio tier for the customer immediately.
        </p>
      </div>

      <div className="space-y-4">
        {state.payments.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#181522]/10 p-10 text-center text-sm text-[#5C5768]">
            No payment submissions yet.
          </div>
        ) : (
          state.payments.map((pay) => (
            <div
              key={pay.id}
              className="bg-white rounded-xl border border-[#181522]/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#6842D9]">
                  {pay.status.toUpperCase()} · {pay.referenceCode} · {pay.amountDisplay}
                </p>
                <h2 className="font-display text-base font-semibold text-[#181522]">
                  {pay.userName} ({pay.userEmail})
                </h2>
                <p className="text-xs text-[#5C5768]">
                  Requested: {pay.targetPlan.toUpperCase()} ({pay.billingCycle}) · Submitted{' '}
                  {new Date(pay.submittedAt).toLocaleString()}
                </p>
                {pay.notes && <p className="text-xs text-[#4A4656] mt-1">Customer note: "{pay.notes}"</p>}
              </div>

              {pay.status === 'pending' ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={notes[pay.id] || ''}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [pay.id]: e.target.value }))}
                    placeholder="Reviewer note (optional)"
                    className="px-3 py-1.5 text-xs rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      reviewPayment(pay.id, 'approved', notes[pay.id]);
                      pushToast('success', 'Payment Approved', `${pay.userName} upgraded to Pro.`);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reviewPayment(pay.id, 'rejected', notes[pay.id]);
                      pushToast('info', 'Payment Declined');
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              ) : (
                <span className="text-xs font-semibold uppercase text-[#5C5768]">
                  Reviewed ({pay.status})
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const AdminCustomOrdersPage: React.FC = () => {
  const { state, updateCustomRequest, pushToast } = usePlatform();
  const [replies, setReplies] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Custom Design Orders</h1>
        <p className="text-sm text-[#5C5768]">Manage status, assignees, internal studio notes, and customer replies.</p>
      </div>

      <div className="space-y-5">
        {state.customRequests.map((req) => (
          <div key={req.id} className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#6842D9]">
                  {req.projectType} · {req.budgetRange} · Target {req.expectedDeliveryDate}
                </p>
                <h2 className="font-display text-lg font-semibold text-[#181522] mt-0.5">{req.projectTitle}</h2>
                <p className="text-xs text-[#5C5768]">
                  {req.name} ({req.email})
                </p>
              </div>
              <CustomSelect
                value={req.status}
                onChange={(v) => {
                  updateCustomRequest(req.id, { status: v as RequestStatus });
                  pushToast('success', `Order moved to ${v}`);
                }}
                className="w-full sm:w-48"
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
              />
            </div>

            <div className="bg-[#FCFBF7] rounded-xl border border-[#181522]/10 p-4 space-y-2 text-xs">
              {req.messages.map((m) => (
                <p key={m.id}>
                  <span className="font-semibold text-[#181522]">{m.senderName}</span>{' '}
                  <span className="text-[#5C5768]">({m.senderRole}):</span> {m.body}
                </p>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={replies[req.id] || ''}
                onChange={(e) => setReplies((prev) => ({ ...prev, [req.id]: e.target.value }))}
                placeholder="Send studio response to customer..."
                className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
              <button
                type="button"
                onClick={() => {
                  const val = (replies[req.id] || '').trim();
                  if (!val) {
                    pushToast('error', 'Enter a response message first');
                    return;
                  }
                  updateCustomRequest(req.id, {}, val, 'team');
                  setReplies((prev) => ({ ...prev, [req.id]: '' }));
                  pushToast('success', 'Reply sent to customer');
                }}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" /> Reply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminEnquiriesPage: React.FC = () => {
  const { state, updateSupportTicket, pushToast } = usePlatform();
  const [replies, setReplies] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Support & Enquiries</h1>
        <p className="text-sm text-[#5C5768]">Respond to contact form submissions and workspace support tickets.</p>
      </div>

      <div className="space-y-4">
        {state.supportTickets.map((tkt) => (
          <div key={tkt.id} className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#6842D9]">{tkt.category}</p>
                <h2 className="font-display text-base font-semibold text-[#181522]">{tkt.subject}</h2>
                <p className="text-xs text-[#5C5768]">
                  {tkt.name} ({tkt.email})
                </p>
              </div>
              <CustomSelect
                value={tkt.status}
                onChange={(v) => {
                  updateSupportTicket(tkt.id, { status: v as RequestStatus });
                  pushToast('success', `Ticket updated to ${v}`);
                }}
                className="w-full sm:w-44"
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
              />
            </div>
            <div className="bg-[#FCFBF7] rounded-xl border border-[#181522]/10 p-3.5 space-y-1.5 text-xs">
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
                placeholder="Write official reply..."
                className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
              <button
                type="button"
                onClick={() => {
                  const val = (replies[tkt.id] || '').trim();
                  if (!val) {
                    pushToast('error', 'Enter a reply message first');
                    return;
                  }
                  updateSupportTicket(tkt.id, {}, val, 'team');
                  setReplies((prev) => ({ ...prev, [tkt.id]: '' }));
                  pushToast('success', 'Support reply recorded');
                }}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-lg bg-[#181522] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" /> Reply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminContentPage: React.FC = () => {
  const {
    state,
    adminUpsertBlogPost,
    adminUpsertHelpArticle,
    adminUpsertFaq,
    adminUpsertShowcase,
    pushToast,
  } = usePlatform();
  const [section, setSection] = useState<'blog' | 'help' | 'faq' | 'showcase'>('blog');

  // Simple create/edit modals
  const [blogModal, setBlogModal] = useState<BlogPost | null>(null);
  const [helpModal, setHelpModal] = useState<HelpArticle | null>(null);
  const [faqModal, setFaqModal] = useState<FAQItem | null>(null);
  const [showcaseModal, setShowcaseModal] = useState<ShowcaseEntry | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Content Management</h1>
          <p className="text-sm text-[#5C5768]">Publish editorial guides, help documentation, FAQs, and showcase entries.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (section === 'blog') {
              setBlogModal({
                id: generateId('blog'),
                slug: `article-${Date.now().toString(36).slice(-4)}`,
                title: '',
                category: 'Design Notes',
                author: 'Pocket Foyer Editorial',
                publishedAt: new Date().toISOString().slice(0, 10),
                readTime: '4 min read',
                excerpt: '',
                coverImage: IMG.summit,
                content: [''],
                status: 'published',
              });
            } else if (section === 'help') {
              setHelpModal({
                id: generateId('hlp'),
                slug: `guide-${Date.now().toString(36).slice(-4)}`,
                category: 'Getting Started',
                title: '',
                summary: '',
                steps: ['Open the dashboard and choose a template.'],
                updatedAt: new Date().toISOString().slice(0, 10),
                status: 'published',
              });
            } else if (section === 'faq') {
              setFaqModal({
                id: generateId('faq'),
                category: 'Platform',
                question: '',
                answer: '',
                featuredOnHome: false,
              });
            } else {
              setShowcaseModal({
                id: generateId('shw'),
                title: '',
                creatorLabel: 'Independent Studio',
                category: 'Business & Brands',
                style: 'Editorial',
                templateId: state.templates[0]?.id || '',
                description: '',
                coverImage: IMG.fashion,
                highlights: ['Custom typography', 'Mobile-first flow'],
              });
            }
          }}
          className="px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start"
        >
          <Plus className="w-3.5 h-3.5" /> Add Entry
        </button>
      </div>

      <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar bg-white rounded-xl border border-[#181522]/10 p-2">
        {(
          [
            ['blog', `Blog & Guides (${state.blogPosts.length})`],
            ['help', `Help Articles (${state.helpArticles.length})`],
            ['faq', `FAQs (${state.faqs.length})`],
            ['showcase', `Showcase (${state.showcaseEntries.length})`],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSection(k)}
            className={`px-3.5 min-h-[38px] rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap ${
              section === k ? 'bg-[#181522] text-white' : 'text-[#5C5768] hover:bg-[#F3F1EE]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 divide-y divide-[#181522]/10">
        {section === 'blog' &&
          state.blogPosts.map((post) => (
            <div key={post.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C5768]">
                  {post.category} · {post.status} · {post.publishedAt}
                </p>
                <h3 className="font-display text-base font-semibold text-[#181522]">{post.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setBlogModal(post)}
                className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-xs font-semibold"
              >
                Edit
              </button>
            </div>
          ))}

        {section === 'help' &&
          state.helpArticles.map((art) => (
            <div key={art.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C5768]">
                  {art.category} · {art.status}
                </p>
                <h3 className="font-display text-base font-semibold text-[#181522]">{art.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpModal(art)}
                className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-xs font-semibold"
              >
                Edit
              </button>
            </div>
          ))}

        {section === 'faq' &&
          state.faqs.map((faq) => (
            <div key={faq.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C5768]">{faq.category}</p>
                <h3 className="font-display text-sm font-semibold text-[#181522]">{faq.question}</h3>
              </div>
              <button
                type="button"
                onClick={() => setFaqModal(faq)}
                className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-xs font-semibold"
              >
                Edit
              </button>
            </div>
          ))}

        {section === 'showcase' &&
          state.showcaseEntries.map((shw) => (
            <div key={shw.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C5768]">
                  {shw.category} · {shw.creatorLabel}
                </p>
                <h3 className="font-display text-base font-semibold text-[#181522]">{shw.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowcaseModal(shw)}
                className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-xs font-semibold"
              >
                Edit
              </button>
            </div>
          ))}
      </div>

      {/* Modals for CMS */}
      <Modal open={Boolean(blogModal)} onClose={() => setBlogModal(null)} title="Blog Post">
        {blogModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminUpsertBlogPost({
                ...blogModal,
                slug: slugifyText(blogModal.title) || blogModal.slug,
              });
              setBlogModal(null);
              pushToast('success', 'Blog post saved');
            }}
            className="space-y-3"
          >
            <input
              type="text"
              required
              placeholder="Title"
              value={blogModal.title}
              onChange={(e) => setBlogModal({ ...blogModal, title: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <input
              type="text"
              placeholder="Category"
              value={blogModal.category}
              onChange={(e) => setBlogModal({ ...blogModal, category: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <textarea
              rows={2}
              placeholder="Excerpt"
              value={blogModal.excerpt}
              onChange={(e) => setBlogModal({ ...blogModal, excerpt: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <CustomSelect
              label="Publication Status"
              value={blogModal.status}
              onChange={(v) => setBlogModal({ ...blogModal, status: v as 'published' | 'draft' })}
              options={[
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
            <textarea
              rows={4}
              placeholder="Body paragraph"
              value={blogModal.content[0] || ''}
              onChange={(e) => setBlogModal({ ...blogModal, content: [e.target.value] })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold">
              Save Post
            </button>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(helpModal)} onClose={() => setHelpModal(null)} title="Help Article">
        {helpModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminUpsertHelpArticle({
                ...helpModal,
                slug: slugifyText(helpModal.title) || helpModal.slug,
                updatedAt: new Date().toISOString().slice(0, 10),
              });
              setHelpModal(null);
              pushToast('success', 'Help article saved');
            }}
            className="space-y-3"
          >
            <input
              type="text"
              required
              placeholder="Title"
              value={helpModal.title}
              onChange={(e) => setHelpModal({ ...helpModal, title: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Category"
                value={helpModal.category}
                onChange={(e) => setHelpModal({ ...helpModal, category: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
              />
              <CustomSelect
                label="Status"
                value={helpModal.status}
                onChange={(v) => setHelpModal({ ...helpModal, status: v as 'published' | 'draft' })}
                options={[
                  { value: 'published', label: 'Published' },
                  { value: 'draft', label: 'Draft' },
                ]}
              />
            </div>
            <textarea
              rows={3}
              placeholder="Summary"
              value={helpModal.summary}
              onChange={(e) => setHelpModal({ ...helpModal, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <textarea
              rows={3}
              placeholder="Steps (one per line)"
              value={helpModal.steps.join('\n')}
              onChange={(e) => setHelpModal({ ...helpModal, steps: e.target.value.split('\n').filter((s) => s.trim().length > 0) })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold">
              Save Article
            </button>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(faqModal)} onClose={() => setFaqModal(null)} title="FAQ Entry">
        {faqModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminUpsertFaq(faqModal);
              setFaqModal(null);
              pushToast('success', 'FAQ saved');
            }}
            className="space-y-3"
          >
            <input
              type="text"
              required
              placeholder="Question"
              value={faqModal.question}
              onChange={(e) => setFaqModal({ ...faqModal, question: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <textarea
              rows={3}
              required
              placeholder="Answer"
              value={faqModal.answer}
              onChange={(e) => setFaqModal({ ...faqModal, answer: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold">
              Save FAQ
            </button>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(showcaseModal)} onClose={() => setShowcaseModal(null)} title="Showcase Entry">
        {showcaseModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminUpsertShowcase(showcaseModal);
              setShowcaseModal(null);
              pushToast('success', 'Showcase entry saved');
            }}
            className="space-y-3"
          >
            <input
              type="text"
              required
              placeholder="Title"
              value={showcaseModal.title}
              onChange={(e) => setShowcaseModal({ ...showcaseModal, title: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <input
              type="text"
              placeholder="Creator / Studio"
              value={showcaseModal.creatorLabel}
              onChange={(e) => setShowcaseModal({ ...showcaseModal, creatorLabel: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <CustomSelect
              label="Category"
              value={showcaseModal.category}
              onChange={(v) => setShowcaseModal({ ...showcaseModal, category: v as TemplateCategory })}
              options={[
                { value: 'Weddings & Celebrations', label: 'Weddings & Celebrations' },
                { value: 'Business & Brands', label: 'Business & Brands' },
                { value: 'Products & Promotions', label: 'Products & Promotions' },
                { value: 'Events & Conferences', label: 'Events & Conferences' },
              ]}
            />
            <CustomSelect
              label="Style"
              value={showcaseModal.style}
              onChange={(v) => setShowcaseModal({ ...showcaseModal, style: v as TemplateStyleTag })}
              options={[
                { value: 'Editorial', label: 'Editorial' },
                { value: 'Architectural', label: 'Architectural' },
                { value: 'Cinematic', label: 'Cinematic' },
              ]}
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={showcaseModal.description}
              onChange={(e) => setShowcaseModal({ ...showcaseModal, description: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold">
              Save Showcase
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { state, adminUpdateSettings, pushToast } = usePlatform();
  const [form, setForm] = useState(state.settings);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Platform Settings</h1>
        <p className="text-sm text-[#5C5768]">
          Configure demonstration pricing, limits, bank details, and announcement banners.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          adminUpdateSettings(form);
          pushToast('success', 'Platform settings updated');
        }}
        className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Brand Name</label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Pro Monthly ($)</label>
            <input
              type="number"
              value={form.proMonthlyPrice}
              onChange={(e) => setForm({ ...form, proMonthlyPrice: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Pro Annual ($)</label>
            <input
              type="number"
              value={form.proAnnualPrice}
              onChange={(e) => setForm({ ...form, proAnnualPrice: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Free Project Limit</label>
            <input
              type="number"
              value={form.freeProjectLimit}
              onChange={(e) => setForm({ ...form, freeProjectLimit: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Bank Transfer Demonstration Label</label>
          <input
            type="text"
            value={form.bankDetailsDemoLabel}
            onChange={(e) => setForm({ ...form, bankDetailsDemoLabel: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Demo Bank Account Name</label>
            <input
              type="text"
              value={form.bankAccountDemoName}
              onChange={(e) => setForm({ ...form, bankAccountDemoName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Demo Account Number</label>
            <input
              type="text"
              value={form.bankAccountDemoNumber}
              onChange={(e) => setForm({ ...form, bankAccountDemoNumber: e.target.value })}
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Maintenance / Announcement Banner</label>
          <input
            type="text"
            value={form.maintenanceBanner}
            onChange={(e) => setForm({ ...form, maintenanceBanner: e.target.value })}
            placeholder="Optional notice banner"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.maintenanceMode}
            onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
            className="accent-[#6842D9]"
          />
          <span>Enable platform-wide maintenance notice mode</span>
        </label>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F]"
        >
          Save Platform Settings
        </button>
      </form>
    </div>
  );
};

export const AdminLogsPage: React.FC = () => {
  const { state } = usePlatform();
  const [search, setSearch] = useState('');

  const logs = state.activityLogs.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.actorName.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.target.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Activity Logs</h1>
        <p className="text-sm text-[#5C5768]">Chronological audit trail of administrative and workspace actions.</p>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action, or target..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 overflow-hidden">
        <div className="sm:hidden divide-y divide-[#181522]/10">
          {logs.map((l) => (
            <div key={l.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-[#181522] truncate">
                  {l.actorName} <span className="text-[#5C5768] font-normal">({l.actorRole})</span>
                </span>
                <span className="font-mono text-[11px] text-[#5C5768] inline-flex items-center gap-1 shrink-0">
                  <Activity className="w-3 h-3" /> {new Date(l.timestamp).toLocaleDateString()}
                </span>
              </div>
              <p className="text-[#4A4656]">{l.action}</p>
              <p className="text-[#6842D9] break-words">{l.target}</p>
            </div>
          ))}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                <th className="py-3 px-4 font-medium">Actor</th>
                <th className="py-3 px-4 font-medium">Action</th>
                <th className="py-3 px-4 font-medium">Target</th>
                <th className="py-3 px-4 font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181522]/10">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-[#FCFBF7]">
                  <td className="py-3 px-4 font-semibold text-[#181522]">
                    {l.actorName} <span className="text-[#5C5768] font-normal">({l.actorRole})</span>
                  </td>
                  <td className="py-3 px-4">{l.action}</td>
                  <td className="py-3 px-4 text-[#6842D9]">{l.target}</td>
                  <td className="py-3 px-4 font-mono text-[#5C5768]">
                    <span className="inline-flex items-center gap-1">
                      <Activity className="w-3 h-3" /> {new Date(l.timestamp).toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
