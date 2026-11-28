import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronDown, Search } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { SafeImage } from '../../components/ui/SafeImage';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { isValidEmail } from '../../services/platformService';
import { SupportTicket } from '../../types';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#FCFBF7]">
      <section className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] py-16 sm:py-24 border-b border-white/12 relative overflow-hidden">
        <div className="absolute inset-0 foyer-grid-dark opacity-45 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#DDF44A]">
            About Pocket Foyer · Studio Manifesto
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight mt-3 leading-[1.05]">
            An architectural entrance for moments that deserve more than a plain link.
          </h1>
          <p className="text-base sm:text-lg text-[#FCFBF7]/80 mt-6 leading-relaxed max-w-3xl">
            Pocket Foyer was conceived around a simple observation: most occasions, independent launches, and creative releases do not need sprawling multi-page websites—they need a warm, memorable threshold that guests can step into from a single URL.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div>
          <div className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.18em] text-[#6842D9] mb-4">
            The Three Spatial Commitments
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#181522]/15 bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#181522]/12 rounded-xl overflow-hidden">
            {[
              {
                num: '01',
                title: 'Intentional Thresholds',
                body: 'Guests never land in an unstructured feed or generic bio list. Every shared link greets them with clear occasion context, rhythm, and action.',
              },
              {
                num: '02',
                title: 'Constraint-Driven Craft',
                body: 'Our formats pair curated typography with tactile motion—envelope creases, rotary scent inspection, vinyl sleeves, and crisp QR passes—without CSS bloat.',
              },
              {
                num: '03',
                title: 'Cross-City Fluency',
                body: 'Engineered to load swiftly across WhatsApp previews, celebratory group chats, and table QR scans from Ikoyi and Osu to Hackney and Westlands.',
              },
            ].map((pillar) => (
              <div key={pillar.title} className="p-6 sm:p-8">
                <span className="font-mono-tabular text-xs font-semibold text-[#6842D9]">{pillar.num}</span>
                <h2 className="font-display text-xl font-semibold mt-2">{pillar.title}</h2>
                <p className="text-sm text-[#433F50] mt-2 leading-relaxed">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#181522]/15 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F3F1EE]/60 border-b border-[#181522]/12 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#181522]">Prototype Architecture Ledger</h2>
            <span className="font-mono-tabular text-[11px] text-[#5C5768]">Three Cohesive Modes</span>
          </div>
          <div className="divide-y divide-[#181522]/10 text-sm">
            {[
              ['Guided 9-Step Studio', 'Schema-aware wizard adapting fields automatically to weddings, menus, drops, forums, and music releases.', '/create'],
              ['Optional Pro Visual Builder', 'Section layer reordering, custom visibility toggles, draggable stickers, and responsive canvas previews.', '/builder'],
              ['Local-First Demonstration Data', 'All drafts, RSVPs, QR check-ins, custom design briefs, and Admin operations sync inside your browser session.', '/dashboard'],
            ].map(([name, desc, route]) => (
              <div key={name} className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-[#181522]">{name}</div>
                  <p className="text-xs text-[#433F50] mt-0.5 leading-relaxed">{desc}</p>
                </div>
                <Link
                  to={route}
                  className="text-xs font-semibold text-[#6842D9] hover:underline shrink-0 min-h-[36px] inline-flex items-center"
                >
                  Inspect Route →
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[#F3F1EE] border border-[#181522]/12 text-xs text-[#5C5768]">
          Prototype Note: Pocket Foyer is presented here as a complete interactive product demonstration. Fictional demonstration brands and projects are used throughout.
        </div>
      </div>
    </div>
  );
};

export const ResourcesPage: React.FC = () => {
  const { state } = usePlatform();
  const posts = state.blogPosts.filter((p) => p.status === 'published');
  const leadPost = posts[0];
  const restPosts = posts.slice(1);

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#181522]/12">
          <div>
            <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
              Resources & Editorial Dispatch
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2">
              Essays, guides & creative notes.
            </h1>
          </div>
          <Link to="/help" className="text-sm font-semibold text-[#6842D9] hover:underline">
            Visit Help Centre →
          </Link>
        </div>

        {/* Lead Featured Editorial Spread */}
        {leadPost && (
          <Link
            to={`/resources/${leadPost.slug}`}
            className="grid grid-cols-1 lg:grid-cols-12 bg-[#181522] text-[#FCFBF7] rounded-xl overflow-hidden border border-[#181522] group relative"
          >
            <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto overflow-hidden">
              <SafeImage
                src={leadPost.coverImage}
                alt={leadPost.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between relative">
              <ArchitecturalCornerMarks tone="light" />
              <div className="space-y-3 relative z-10">
                <div className="font-mono-tabular text-xs text-[#DDF44A]">
                  LEAD ESSAY · {leadPost.category} · {leadPost.readTime}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight group-hover:text-[#DDF44A] transition-colors">
                  {leadPost.title}
                </h2>
                <p className="text-sm text-[#FCFBF7]/80 leading-relaxed">{leadPost.excerpt}</p>
              </div>
              <div className="pt-6 text-xs font-semibold text-[#DDF44A] relative z-10">
                Read featured essay →
              </div>
            </div>
          </Link>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restPosts.map((post) => (
            <Link
              key={post.id}
              to={`/resources/${post.slug}`}
              className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#6842D9] transition-colors foyer-card-interactive"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-[#F3F1EE]">
                  <SafeImage src={post.coverImage} alt={post.title} />
                </div>
                <div className="p-6">
                  <div className="text-xs text-[#5C5768]">
                    {post.category} · {post.publishedAt} · {post.readTime}
                  </div>
                  <h2 className="font-display text-xl font-semibold mt-1.5 text-[#181522]">
                    {post.title}
                  </h2>
                  <p className="text-xs text-[#433F50] mt-2 leading-relaxed">{post.excerpt}</p>
                </div>
              </div>
              <div className="px-6 pb-6 text-xs font-semibold text-[#6842D9]">Read article →</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();
  const published = state.blogPosts.filter((p) => p.status === 'published');
  const post = published.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="bg-[#FCFBF7] py-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-white border border-[#181522]/12 rounded-xl p-8 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Article not found</h1>
          <p className="text-sm text-[#5C5768]">This guide may be unpublished or moved.</p>
          <Link to="/resources" className="inline-flex px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold">
            Return to Resources
          </Link>
        </div>
      </div>
    );
  }

  const related = published.filter((p) => p.id !== post.id).slice(0, 2);

  return (
    <div className="bg-[#FCFBF7] py-14 sm:py-20">
      <article className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to="/resources" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5768] hover:text-[#181522] mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Resources
        </Link>
        <div className="text-xs text-[#5C5768]">
          {post.category} · {post.publishedAt} · {post.readTime}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight mt-2 leading-[1.08]">{post.title}</h1>
        <p className="text-xs text-[#5C5768] mt-3">By {post.author}</p>

        <div className="my-8 aspect-[16/9] rounded-xl overflow-hidden border border-[#181522]/15">
          <SafeImage src={post.coverImage} alt={post.title} />
        </div>

        <div className="space-y-5 text-base text-[#181522]/90 leading-[1.75]">
          {post.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#181522]/12">
            <h2 className="font-display text-xl font-semibold mb-4">Related Reading</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((r) => (
                <Link key={r.id} to={`/resources/${r.slug}`} className="p-4 rounded-xl bg-white border border-[#181522]/14 hover:border-[#6842D9] transition-colors">
                  <div className="text-xs text-[#5C5768]">{r.category}</div>
                  <div className="font-display font-semibold mt-1">{r.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};

export const HelpCentrePage: React.FC = () => {
  const { state } = usePlatform();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const articles = state.helpArticles.filter((a) => {
    if (a.status !== 'published') return false;
    if (cat !== 'All' && a.category !== cat) return false;
    if (query.trim()) {
      const hay = `${a.title} ${a.summary} ${a.category}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    }
    return true;
  });

  const categories = ['All', ...Array.from(new Set(state.helpArticles.map((a) => a.category)))];

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
            Help Centre
          </span>
          <h1 className="font-display text-4xl font-semibold tracking-tight mt-2">
            Guides for creating, sharing, and checking guests in.
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C5768] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help articles..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-lg bg-white border border-[#181522]/15 text-base sm:text-sm"
            />
          </div>
          <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                  cat === c ? 'bg-[#181522] text-[#DDF44A] border-[#181522]' : 'bg-white border-[#181522]/15'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {articles.map((art) => (
            <Link
              key={art.id}
              to={`/help/${art.slug}`}
              className="block bg-white border border-[#181522]/14 rounded-xl p-6 hover:border-[#6842D9] transition-colors"
            >
              <div className="text-xs text-[#6842D9] font-medium">{art.category}</div>
              <h2 className="font-display text-xl font-semibold mt-1">{art.title}</h2>
              <p className="text-sm text-[#433F50] mt-1.5">{art.summary}</p>
            </Link>
          ))}
          {articles.length === 0 && (
            <div className="p-8 bg-white rounded-xl border border-[#181522]/14 text-center text-sm text-[#5C5768]">
              No guides matched "{query}". Try another term or <Link to="/contact" className="text-[#6842D9] underline">contact support</Link>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const HelpArticlePage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();
  const article = state.helpArticles.find((a) => a.slug === slug && a.status === 'published');

  if (!article) {
    return (
      <div className="bg-[#FCFBF7] py-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-white border border-[#181522]/12 rounded-xl p-8 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Help guide not found</h1>
          <p className="text-sm text-[#5C5768]">Try searching our Help Centre for another topic.</p>
          <Link to="/help" className="inline-flex px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold">
            Back to Help Centre
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FCFBF7] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to="/help" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5768] hover:text-[#181522] mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Help Centre
        </Link>
        <div className="text-xs font-semibold text-[#6842D9]">{article.category}</div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2">{article.title}</h1>
        <p className="text-base text-[#433F50] mt-3">{article.summary}</p>

        <div className="mt-8 bg-white border border-[#181522]/14 rounded-xl p-6 sm:p-8 space-y-5">
          {article.steps.map((step, i) => (
            <div key={i} className="flex items-start gap-4">
              <span className="w-7 h-7 rounded bg-[#F0EBFF] text-[#39216F] font-mono-tabular text-xs font-semibold flex items-center justify-center shrink-0">
                0{i + 1}
              </span>
              <p className="text-sm text-[#181522] leading-relaxed pt-0.5">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { state } = usePlatform();
  const [openId, setOpenId] = useState<string | null>(state.faqs[0]?.id || null);

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
          Frequently Asked Questions
        </span>
        <h1 className="font-display text-4xl font-semibold tracking-tight mt-2 mb-8">
          Answers across templates, sharing, and plans.
        </h1>
        <div className="space-y-3">
          {state.faqs.map((faq) => {
            const open = openId === faq.id;
            return (
              <div key={faq.id} className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F3F1EE]/40 transition-colors"
                >
                  <div>
                    <div className="text-[11px] text-[#6842D9] font-medium">{faq.category}</div>
                    <div className="font-display font-semibold text-base text-[#181522]">{faq.question}</div>
                  </div>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="px-6 pb-5 pt-3 border-t border-[#181522]/10 text-sm text-[#433F50] leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { currentUser, submitSupportTicket, pushToast } = usePlatform();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [category, setCategory] = useState<SupportTicket['category']>('General Enquiry');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || !subject.trim() || !description.trim()) {
      setError('Please enter your name, a valid email, a subject, and your message.');
      return;
    }
    setError('');
    submitSupportTicket({
      userId: currentUser?.id,
      name: name.trim(),
      email: email.trim(),
      category,
      subject: subject.trim(),
      description: description.trim(),
      attachmentNames: [],
    });
    setSent(true);
    pushToast('success', 'Enquiry sent', 'Your message is saved in Support & Enquiries.');
  };

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
            Correspondence Desk
          </span>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Get in touch.</h1>
          <p className="text-sm text-[#433F50] leading-relaxed">
            Reach out for technical questions, business partnerships, or custom project enquiries. All submissions connect directly to the Admin Enquiries console.
          </p>
        </div>

        <div className="md:col-span-7 bg-white border border-[#181522]/15 rounded-xl p-6 sm:p-8">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
              <h2 className="font-display text-2xl font-semibold">Message Received</h2>
              <p className="text-sm text-[#433F50]">Thank you for writing in. Our demonstration team has logged your enquiry.</p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setSubject('');
                  setDescription('');
                }}
                className="px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Your Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                  />
                </div>
              </div>
              <CustomSelect
                label="Enquiry Type"
                value={category}
                onChange={(v) => setCategory(v as SupportTicket['category'])}
                options={[
                  { value: 'General Enquiry', label: 'General Enquiry' },
                  { value: 'Technical Support', label: 'Technical Support' },
                  { value: 'Business Partnership', label: 'Business Partnership' },
                  { value: 'Custom Design', label: 'Custom Design' },
                  { value: 'Other', label: 'Other' },
                ]}
              />
              <div>
                <label className="block text-xs font-medium mb-1">Subject *</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Message *</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-w-0 px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>
              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
              <button
                type="submit"
                className="w-full py-3 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
