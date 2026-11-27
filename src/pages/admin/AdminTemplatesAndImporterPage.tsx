import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import JSZip from 'jszip';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  FileArchive,
  Layers,
  Plus,
  Search,
  Tag,
  Upload,
  XCircle,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { IMG } from '../../data/seedData';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { generateId, slugifyText } from '../../services/platformService';
import { PlanTier, TemplateCategory, TemplateDefinition, TemplateStyleTag } from '../../types';

const ALL_CATEGORIES: TemplateCategory[] = [
  'Weddings & Celebrations',
  'Events & Conferences',
  'Business & Brands',
  'Products & Promotions',
  'Entertainment & Releases',
  'Professional & Portfolio',
  'Personal Stories',
  'Seasonal Experiences',
  'Culture & Community',
  'Unconventional Experiences',
];

const ALL_STYLES: TemplateStyleTag[] = [
  'Editorial',
  'Architectural',
  'Playful',
  'Minimal',
  'Cinematic',
  'Tactile',
];

export const AdminTemplatesPage: React.FC = () => {
  const { state, upsertTemplate, pushToast } = usePlatform();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [editing, setEditing] = useState<TemplateDefinition | null>(null);

  const list = state.templates.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreateNewDraft = () => {
    const base = state.templates[0];
    const draft: TemplateDefinition = {
      ...base,
      id: generateId('tpl'),
      slug: `custom-template-${Date.now().toString(36).slice(-4)}`,
      name: 'Untitled Studio Template',
      status: 'draft',
      featured: false,
      isNew: true,
      version: '1.0.0',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setEditing(draft);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Template Management</h1>
          <p className="text-sm text-[#5C5768]">
            Edit metadata, manage tiers, and publish or archive templates without altering existing customer projects.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/importer"
            className="px-4 py-2 rounded-lg border border-[#181522]/15 bg-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F1EE]"
          >
            <Upload className="w-3.5 h-3.5 text-[#6842D9]" /> Import ZIP
          </Link>
          <button
            type="button"
            onClick={handleCreateNewDraft}
            className="px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#39216F]"
          >
            <Plus className="w-3.5 h-3.5" /> New Template Record
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-nowrap sm:flex-wrap gap-1 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {(['all', 'published', 'draft', 'archived'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 min-h-[36px] rounded-lg text-xs font-semibold capitalize shrink-0 whitespace-nowrap ${
                statusFilter === s ? 'bg-[#181522] text-white' : 'text-[#5C5768] hover:bg-[#F3F1EE]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64 min-w-0">
          <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter templates..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {list.map((tpl) => (
          <div key={tpl.id} className="foyer-card-interactive bg-white rounded-xl border border-[#181522]/12 hover:border-[#6842D9]/50 overflow-hidden flex flex-col">
            <div className="aspect-[16/9] relative bg-[#F3F1EE]">
              <SafeImage src={tpl.coverImage} alt={tpl.name} className="w-full h-full object-cover" />
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#181522]/85 text-[#FCFBF7] text-[10px] font-semibold uppercase">
                {tpl.status} · {tpl.plan}
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#5C5768]">
                  {tpl.category} · v{tpl.version}
                </p>
                <h2 className="font-display text-base font-semibold text-[#181522] mt-0.5">{tpl.name}</h2>
                <p className="text-xs text-[#4A4656] mt-1 line-clamp-2">{tpl.tagline}</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[#181522]/10">
                <button
                  type="button"
                  onClick={() => setEditing(tpl)}
                  className="flex-1 min-h-[38px] py-1.5 px-3 rounded-lg bg-[#181522] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit Metadata
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const copy: TemplateDefinition = {
                      ...tpl,
                      id: generateId('tpl'),
                      slug: `${tpl.slug}-copy-${Date.now().toString(36).slice(-3)}`,
                      name: `${tpl.name} (Draft Copy)`,
                      status: 'draft',
                    };
                    upsertTemplate(copy);
                    pushToast('success', 'Template duplicated as draft');
                  }}
                  title="Duplicate template"
                  className="w-9 h-9 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Template Record"
        subtitle={editing?.slug}
        maxWidthClass="max-w-xl"
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertTemplate({ ...editing, updatedAt: new Date().toISOString().slice(0, 10) });
              setEditing(null);
              pushToast('success', 'Template catalog updated');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium mb-1">Template Name</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Tagline</label>
              <input
                type="text"
                required
                value={editing.tagline}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomSelect
                label="Category"
                value={editing.category}
                onChange={(v) => setEditing({ ...editing, category: v as TemplateCategory })}
                options={ALL_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
              <CustomSelect
                label="Style"
                value={editing.style}
                onChange={(v) => setEditing({ ...editing, style: v as TemplateStyleTag })}
                options={ALL_STYLES.map((s) => ({ value: s, label: s }))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <CustomSelect
                label="Plan Tier"
                value={editing.plan}
                onChange={(v) => setEditing({ ...editing, plan: v as PlanTier })}
                options={[
                  { value: 'free', label: 'Free' },
                  { value: 'pro', label: 'Pro' },
                ]}
              />
              <CustomSelect
                label="Catalog Status"
                value={editing.status}
                onChange={(v) => setEditing({ ...editing, status: v as any })}
                options={[
                  { value: 'published', label: 'Published' },
                  { value: 'draft', label: 'Draft' },
                  { value: 'archived', label: 'Archived' },
                ]}
              />
              <div>
                <label className="block text-xs font-medium mb-1">Version</label>
                <input
                  type="text"
                  value={editing.version}
                  onChange={(e) => setEditing({ ...editing, version: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#181522]/15 bg-white"
                />
              </div>
            </div>
            <div className="flex gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="accent-[#6842D9]"
                />
                Featured in Library
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isNew)}
                  onChange={(e) => setEditing({ ...editing, isNew: e.target.checked })}
                  className="accent-[#6842D9]"
                />
                Mark as New
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F]"
            >
              Save Template Changes
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

interface InspectedZipPackage {
  id: string;
  fileName: string;
  valid: boolean;
  files: string[];
  manifest?: {
    id?: string;
    name?: string;
    version?: string;
    author?: string;
    renderMode?: TemplateDefinition['renderMode'];
    tagline?: string;
  };
  config?: {
    supportsRegistration?: boolean;
    dependencies?: Record<string, string>;
  };
  schemaFieldsCount: number;
  warnings: string[];
  errors: string[];
  assignedCategory: TemplateCategory;
  assignedPlan: PlanTier;
  imported: boolean;
}

export const AdminTemplateImporterPage: React.FC = () => {
  const { upsertTemplate, state, pushToast } = usePlatform();
  const [packages, setPackages] = useState<InspectedZipPackage[]>([]);
  const [inspecting, setInspecting] = useState(false);

  const inspectZipFile = async (file: File): Promise<InspectedZipPackage> => {
    const errors: string[] = [];
    const warnings: string[] = [];
    let files: string[] = [];
    let manifest: InspectedZipPackage['manifest'];
    let config: InspectedZipPackage['config'];
    let schemaFieldsCount = 0;

    try {
      const zip = await JSZip.loadAsync(file);
      files = Object.keys(zip.files).filter((k) => !zip.files[k].dir);

      const findEntry = (name: string) =>
        files.find((f) => f === name || f.endsWith(`/${name}`));

      const manifestPath = findEntry('template.manifest.json');
      const configPath = findEntry('template.config.json');
      const schemaPath = findEntry('template.schema.json');
      const hasSource = files.some((f) => f.endsWith('.tsx') || f.endsWith('.ts') || f.endsWith('.jsx'));
      const hasAssets = files.some((f) => f.includes('assets/'));
      const hasReadme = files.some((f) => f.toLowerCase().endsWith('readme.md'));

      if (!manifestPath) {
        errors.push('Missing required template.manifest.json');
      } else {
        try {
          manifest = JSON.parse(await zip.files[manifestPath].async('text'));
          if (!manifest?.name) errors.push('template.manifest.json is missing "name".');
          if (!manifest?.version) errors.push('template.manifest.json is missing "version".');
        } catch {
          errors.push('template.manifest.json contains invalid JSON syntax.');
        }
      }

      if (!configPath) {
        errors.push('Missing required template.config.json');
      } else {
        try {
          config = JSON.parse(await zip.files[configPath].async('text'));
        } catch {
          errors.push('template.config.json contains invalid JSON syntax.');
        }
      }

      if (!schemaPath) {
        errors.push('Missing required template.schema.json');
      } else {
        try {
          const parsedSchema = JSON.parse(await zip.files[schemaPath].async('text'));
          if (Array.isArray(parsedSchema.fields)) {
            schemaFieldsCount = parsedSchema.fields.length;
          } else {
            errors.push('template.schema.json must export a "fields" array.');
          }
        } catch {
          errors.push('template.schema.json contains invalid JSON syntax.');
        }
      }

      if (!hasSource) warnings.push('No .tsx/.ts component entry detected; falling back to editorial renderer.');
      if (!hasAssets) warnings.push('No assets/ directory found; default studio cover image will be assigned.');
      if (!hasReadme) warnings.push('Optional README.md documentation file not present.');

      if (config?.dependencies && config.dependencies['react']?.includes('17')) {
        warnings.push('Dependency warning: package specifies React 17 peer requirement (host uses React 19).');
      }
    } catch {
      errors.push('File could not be parsed as a valid ZIP archive.');
    }

    return {
      id: generateId('zip'),
      fileName: file.name,
      valid: errors.length === 0,
      files,
      manifest,
      config,
      schemaFieldsCount,
      warnings,
      errors,
      assignedCategory: 'Business & Brands',
      assignedPlan: 'pro',
      imported: false,
    };
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setInspecting(true);
    const results: InspectedZipPackage[] = [];
    for (const file of Array.from(fileList)) {
      results.push(await inspectZipFile(file));
    }
    setPackages((prev) => [...results, ...prev]);
    setInspecting(false);
    e.target.value = '';
  };

  const downloadSampleZip = async (validSample: boolean) => {
    const zip = new JSZip();
    if (validSample) {
      zip.file(
        'template.manifest.json',
        JSON.stringify(
          {
            id: 'atelier-ceramic-open-day',
            name: 'Kyoto & Lagos Ceramic Open Studio',
            version: '1.2.0',
            author: 'Pocket Foyer Partner Lab',
            renderMode: 'craft_portfolio',
            tagline: 'Tactile stoneware exhibition microsite with studio visit RSVPs.',
          },
          null,
          2
        )
      );
      zip.file(
        'template.config.json',
        JSON.stringify(
          {
            supportsRegistration: true,
            dependencies: { react: '^19.0.0', 'lucide-react': '^0.500.0' },
          },
          null,
          2
        )
      );
      zip.file(
        'template.schema.json',
        JSON.stringify(
          {
            fields: [
              { key: 'studioName', label: 'Studio Name', type: 'text', required: true },
              { key: 'eventDate', label: 'Open Day Date', type: 'date', required: true },
              { key: 'statement', label: 'Curatorial Note', type: 'textarea', required: true },
            ],
          },
          null,
          2
        )
      );
      zip.file('src/Template.tsx', '// Template entry inspected statically — never executed in-browser\nexport const Template = () => null;');
      zip.file('assets/manifest.txt', 'Static image references bundled in assets/');
      zip.file('README.md', '# Sample Valid Pocket Foyer Template Package\nIncludes manifest, config, and schema.');
    } else {
      zip.file('template.manifest.json', '{ "brokenJson": true, ');
      zip.file('README.md', 'Incomplete invalid package missing config and schema.');
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = validSample ? 'sample-valid-template.zip' : 'sample-invalid-template.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportAsDraft = (pkg: InspectedZipPackage) => {
    if (!pkg.valid || pkg.imported) return;
    const base = state.templates[0];
    const tplName = pkg.manifest?.name || pkg.fileName.replace(/\.zip$/i, '');
    const record: TemplateDefinition = {
      ...base,
      id: generateId('tpl'),
      slug: `${slugifyText(tplName)}-${Date.now().toString(36).slice(-3)}`,
      name: tplName,
      category: pkg.assignedCategory,
      style: 'Editorial',
      plan: pkg.assignedPlan,
      status: 'draft',
      isNew: true,
      featured: false,
      fullInteractiveDemo: false,
      renderMode: pkg.manifest?.renderMode || 'generic_editorial',
      tagline: pkg.manifest?.tagline || `Imported from ${pkg.fileName}`,
      description: `Draft template imported via ZIP Inspector (${pkg.files.length} archive files validated). Requires future isolated build verification prior to custom bundle execution.`,
      coverImage: IMG.ceramic,
      galleryImages: [IMG.ceramic],
      supportsRegistration: pkg.config?.supportsRegistration ?? true,
      version: pkg.manifest?.version || '1.0.0',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    upsertTemplate(record);
    setPackages((prev) => prev.map((p) => (p.id === pkg.id ? { ...p, imported: true } : p)));
    pushToast('success', 'Imported as draft template', `${record.name} added to Template Management.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Template Package Importer</h1>
          <p className="text-sm text-[#5C5768]">
            Inspect single or bulk <code className="font-mono">.zip</code> packages locally via JSZip without executing untrusted JavaScript.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadSampleZip(true)}
            className="px-3.5 py-2 rounded-lg border border-[#181522]/15 bg-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F1EE]"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" /> Valid Sample ZIP
          </button>
          <button
            type="button"
            onClick={() => downloadSampleZip(false)}
            className="px-3.5 py-2 rounded-lg border border-[#181522]/15 bg-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F1EE]"
          >
            <Download className="w-3.5 h-3.5 text-[#DC2626]" /> Invalid Sample ZIP
          </button>
        </div>
      </div>

      {/* Upload Dropzone */}
      <label className="block bg-white foyer-grid-fine border-2 border-dashed border-[#6842D9]/40 rounded-xl p-6 sm:p-10 text-center cursor-pointer hover:bg-[#F0EBFF]/25 transition-colors">
        <FileArchive className="w-10 h-10 text-[#6842D9] mx-auto mb-3" />
        <p className="font-display text-lg font-semibold text-[#181522]">
          {inspecting ? 'Inspecting ZIP archives...' : 'Select one or multiple template .zip archives'}
        </p>
        <p className="text-xs text-[#5C5768] mt-1">
          Validates template.manifest.json, template.config.json, and template.schema.json. Execution & compilation are simulated safely.
        </p>
        <input type="file" accept=".zip" multiple onChange={handleFilesSelected} className="hidden" />
      </label>

      {/* Inspection Results */}
      {packages.length > 0 && (
        <div className="space-y-4">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {pkg.valid ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#DC2626] shrink-0" />
                  )}
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#181522]">
                      {pkg.manifest?.name || pkg.fileName}
                    </h2>
                    <p className="text-xs font-mono text-[#5C5768]">
                      {pkg.fileName} · {pkg.files.length} files · {pkg.schemaFieldsCount} schema fields
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold uppercase ${
                    pkg.valid ? 'text-emerald-700' : 'text-[#DC2626]'
                  }`}
                >
                  {pkg.valid ? 'Validation Passed (Build Simulated)' : 'Validation Failed'}
                </span>
              </div>

              {pkg.errors.length > 0 && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 space-y-1">
                  {pkg.errors.map((err, i) => (
                    <p key={i}>• {err}</p>
                  ))}
                </div>
              )}

              {pkg.warnings.length > 0 && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  {pkg.warnings.map((w, i) => (
                    <p key={i} className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {w}
                    </p>
                  ))}
                </div>
              )}

              <div className="text-xs text-[#5C5768]">
                <p className="font-semibold text-[#181522] mb-1">Detected Archive Entries:</p>
                <p className="font-mono break-all">{pkg.files.slice(0, 12).join(', ')}</p>
              </div>

              {pkg.valid && (
                <div className="pt-3 border-t border-[#181522]/10 flex flex-col sm:flex-row sm:items-end gap-3">
                  <CustomSelect
                    label="Assign Category"
                    value={pkg.assignedCategory}
                    onChange={(v) =>
                      setPackages((prev) =>
                        prev.map((p) => (p.id === pkg.id ? { ...p, assignedCategory: v as TemplateCategory } : p))
                      )
                    }
                    className="w-full sm:w-64"
                    options={ALL_CATEGORIES.map((c) => ({ value: c, label: c }))}
                  />
                  <CustomSelect
                    label="Assign Plan Tier"
                    value={pkg.assignedPlan}
                    onChange={(v) =>
                      setPackages((prev) =>
                        prev.map((p) => (p.id === pkg.id ? { ...p, assignedPlan: v as PlanTier } : p))
                      )
                    }
                    className="w-full sm:w-36"
                    options={[
                      { value: 'free', label: 'Free' },
                      { value: 'pro', label: 'Pro' },
                    ]}
                  />
                  <button
                    type="button"
                    disabled={pkg.imported}
                    onClick={() => handleImportAsDraft(pkg)}
                    className="w-full sm:w-auto min-h-[42px] px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#39216F] disabled:opacity-50"
                  >
                    {pkg.imported ? 'Imported as Draft' : 'Import as Draft Template'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminCategoriesPage: React.FC = () => {
  const { state } = usePlatform();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Template Categories</h1>
        <p className="text-sm text-[#5C5768]">
          Distribution of templates and active customer experiences across the 10 curated categories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ALL_CATEGORIES.map((cat) => {
          const tplCount = state.templates.filter((t) => t.category === cat).length;
          const projCount = state.projects.filter((p) => {
            const tpl = state.templates.find((t) => t.id === p.templateId);
            return tpl?.category === cat;
          }).length;
          return (
            <div
              key={cat}
              className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#F0EBFF] text-[#39216F] flex items-center justify-center shrink-0">
                  <Tag className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-semibold text-[#181522] truncate">{cat}</h2>
                  <p className="text-xs text-[#5C5768]">
                    {tplCount} templates · {projCount} customer projects
                  </p>
                </div>
              </div>
              <Link
                to={`/templates?category=${encodeURIComponent(cat)}`}
                className="text-xs font-semibold text-[#6842D9] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <Layers className="w-3.5 h-3.5" /> View
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};
