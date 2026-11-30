import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  LayoutGrid,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  AppMode,
  CustomSectionEntry,
  DocCustomization,
  DocLanguage,
  POSTER_ASPECT_RATIOS,
  PageFormat,
} from '../types/builder';
import { LABELS } from '../data/i18n';
import { getTemplateById } from '../data/templates';
import { makeId } from '../utils/storage';

interface CustomizePanelProps {
  mode: AppMode;
  pageFormat: PageFormat;
  language: DocLanguage;
  templateId: string;
  customization: DocCustomization;
  showPhoto: boolean;
  hasPhoto: boolean;
  customSections: CustomSectionEntry[];
  onChangeCustomization: (next: DocCustomization) => void;
  onTogglePhoto: () => void;
  onChangeCustomSections: (next: CustomSectionEntry[]) => void;
  onResetDefaults: () => void;
  onSwitchTemplate?: () => void;
}

const COLOR_SWATCHES = [
  { hex: '', labelEn: 'Default', labelBn: 'ডিফল্ট' },
  { hex: '#164e3f', labelEn: 'Forest', labelBn: 'পান্না' },
  { hex: '#17365d', labelEn: 'Navy', labelBn: 'নেভি' },
  { hex: '#7c1d2b', labelEn: 'Maroon', labelBn: 'মেরুন' },
  { hex: '#b91c1c', labelEn: 'Crimson', labelBn: 'লাল' },
  { hex: '#134e4a', labelEn: 'Teal', labelBn: 'টিল' },
  { hex: '#7a5228', labelEn: 'Bronze', labelBn: 'ব্রোঞ্জ' },
  { hex: '#9a3412', labelEn: 'Terracotta', labelBn: 'টেরাকোটা' },
  { hex: '#18181b', labelEn: 'Black', labelBn: 'সাদাকালো' },
];

type AccordionKey = 'appearance' | 'layout' | 'modeOptions' | 'sections' | 'custom';

function AccordionSection({
  title,
  summary,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  summary?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-[#e5e0d8] rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full px-4 py-3 min-h-[48px] flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#fbfaf7] transition-colors"
      >
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[#1a1816]">{title}</div>
          {!isOpen && summary && (
            <div className="text-xs text-[#635e56] truncate mt-0.5">{summary}</div>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#635e56] shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div className="px-4 pb-4 pt-3 border-t border-[#f0ece4] space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}

export function CustomizePanel({
  mode,
  pageFormat,
  language,
  templateId,
  customization,
  showPhoto,
  hasPhoto,
  customSections,
  onChangeCustomization,
  onTogglePhoto,
  onChangeCustomSections,
  onResetDefaults,
  onSwitchTemplate,
}: CustomizePanelProps) {
  const L = LABELS[language];
  const isBn = language === 'bn';
  const tpl = getTemplateById(mode, templateId);

  const [openGroups, setOpenGroups] = useState<Record<AccordionKey, boolean>>({
    appearance: true,
    layout: false,
    modeOptions: mode === 'poster' || mode === 'invoice',
    sections: false,
    custom: customSections.length > 0,
  });

  const toggleGroup = (key: AccordionKey) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const twoPageOnlyKeys = new Set(
    mode === 'cv'
      ? ['trainings', 'references', 'declaration']
      : mode === 'biodata'
      ? ['about']
      : []
  );
  const visibleOrderKeys =
    (mode === 'cv' || mode === 'biodata') && pageFormat === '1-page'
      ? customization.sectionOrder.filter((k) => !twoPageOnlyKeys.has(k))
      : customization.sectionOrder;

  const update = (patch: Partial<DocCustomization>) =>
    onChangeCustomization({ ...customization, ...patch });

  const sectionLabels: Record<string, string> = ((): Record<string, string> => {
    switch (mode) {
      case 'cv':
        return {
          objective: L.careerObjective,
          experience: L.experience,
          education: L.education,
          skills: L.skills,
          projects: L.projects,
          trainings: L.trainings,
          custom: isBn ? 'কাস্টম সেকশন' : 'Custom Sections',
          personal: L.personalInfo,
          references: L.references,
          declaration: L.declaration,
        };
      case 'biodata':
        return {
          personal: L.personalDetails,
          careerEducation: L.educationCareer,
          family: L.familyBackground,
          address: L.addressDetails,
          about: L.aboutMe,
          expectations: L.partnerExpectations,
          custom: isBn ? 'কাস্টম সেকশন' : 'Custom Sections',
          guardian: L.guardianContact,
        };
      case 'job_app':
        return {
          recipient: isBn ? 'প্রাপক ও তারিখ (বরাবর)' : 'Recipient & Date',
          subject: isBn ? 'বিষয় (Subject)' : 'Subject Line',
          body: isBn ? 'আবেদনের মূল বক্তব্য' : 'Letter Body',
          enclosures: isBn ? 'সংযুক্তি (Enclosures)' : 'Enclosures',
          custom: isBn ? 'কাস্টম সেকশন' : 'Custom Sections',
          signature: isBn ? 'স্বাক্ষর ও নাম' : 'Sign-Off & Signature',
        };
      case 'office_letter':
        return {
          letterhead: isBn ? 'লেটারহেড / তারিখ ও স্মারক' : 'Letterhead / Date & Ref',
          recipient: isBn ? 'প্রাপক (বরাবর)' : 'Recipient (To)',
          through: isBn ? 'মাধ্যম (Through)' : 'Through Line',
          subject: isBn ? 'বিষয় (Subject)' : 'Subject',
          body: isBn ? 'দরখাস্তের মূল বক্তব্য' : 'Letter Body',
          cc: isBn ? 'অনুলিপি (CC)' : 'Copy To (CC)',
          custom: isBn ? 'কাস্টম সেকশন' : 'Custom Sections',
          signature: isBn ? 'স্বাক্ষর ও প্রেরকের তথ্য' : 'Signature & Sender Block',
        };
      case 'poster':
        return {
          headline: isBn ? 'প্রধান শিরোনাম ব্যানার' : 'Headline Banner',
          price: isBn ? 'ভাড়া / সম্মানী বক্স' : 'Rent / Honorarium Box',
          details: isBn ? 'মূল তথ্য ও ছবি' : 'Key Specs & Photo',
          features: isBn ? 'সুবিধাসমূহ তালিকা' : 'Features Checklist',
          address: isBn ? 'ঠিকানা ও যোগাযোগ বক্স' : 'Address & Phone Box',
          custom: isBn ? 'কাস্টম সেকশন' : 'Custom Sections',
          strips: isBn ? 'কাটার উপযোগী ফোন স্লিপ' : 'Tear-Off Phone Strips',
        };
      case 'invoice':
        return {
          parties: isBn ? 'ক্রেতা ও ইনভয়েস নম্বর' : 'Bill To & Invoice Info',
          items: isBn ? 'পণ্য ও সেবার ছক' : 'Line Items Table',
          totals: isBn ? 'মোট হিসাব, ভ্যাট ও পেমেন্ট' : 'Totals, VAT & Payment',
          takaWords: isBn ? 'কথায় টাকা (লক্ষ/কোটি)' : 'Amount in Words',
          payment: isBn ? 'বিকাশ / নগদ / ব্যাংক' : 'bKash / Nagad / Bank',
          notes: isBn ? 'নোট ও শর্তাবলি' : 'Notes & Terms',
          custom: isBn ? 'কাস্টম সেকশন' : 'Custom Sections',
          signatures: isBn ? 'স্বাক্ষর লাইন' : 'Signatures',
        };
    }
  })();

  const toggleSection = (key: string) => {
    const exists = customization.hiddenSections.includes(key);
    update({
      hiddenSections: exists
        ? customization.hiddenSections.filter((k) => k !== key)
        : [...customization.hiddenSections, key],
    });
  };

  const moveSection = (visibleIdx: number, dir: -1 | 1) => {
    const targetVisibleIdx = visibleIdx + dir;
    if (targetVisibleIdx < 0 || targetVisibleIdx >= visibleOrderKeys.length) return;
    const keyA = visibleOrderKeys[visibleIdx];
    const keyB = visibleOrderKeys[targetVisibleIdx];
    const idxA = customization.sectionOrder.indexOf(keyA);
    const idxB = customization.sectionOrder.indexOf(keyB);
    if (idxA === -1 || idxB === -1) return;
    const next = [...customization.sectionOrder];
    [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
    update({ sectionOrder: next });
  };

  const addCustomSection = () => {
    setOpenGroups((prev) => ({ ...prev, custom: true }));
    onChangeCustomSections([
      ...customSections,
      { id: makeId('custom'), title: '', content: '' },
    ]);
  };

  const updateCustomSection = (id: string, patch: Partial<CustomSectionEntry>) => {
    onChangeCustomSections(
      customSections.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const removeCustomSection = (id: string) => {
    onChangeCustomSections(customSections.filter((c) => c.id !== id));
  };

  const Segmented = <T extends string>({
    value,
    options,
    onSelect,
  }: {
    value: T;
    options: Array<{ id: T; label: string }>;
    onSelect: (v: T) => void;
  }) => (
    <div className="grid grid-flow-col auto-cols-fr gap-1 p-1 bg-[#f0ece4] border border-[#e5e0d8] rounded-lg min-w-0">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onSelect(opt.id)}
          className={`py-1.5 px-2 min-h-[34px] text-xs font-semibold rounded-md cursor-pointer truncate transition-colors ${
            value === opt.id
              ? 'bg-white text-[#1a1816] shadow-xs'
              : 'text-[#635e56] hover:text-[#1a1816]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  const showPhotoControls = mode === 'cv' || mode === 'biodata' || mode === 'poster';
  const showSignatureControls =
    mode === 'job_app' || mode === 'office_letter' || mode === 'invoice' || mode === 'cv';
  const showBorderControl =
    mode === 'job_app' || mode === 'office_letter' || mode === 'poster' || mode === 'invoice';
  const hasLayoutGroup = showPhotoControls || showSignatureControls || showBorderControl;
  const hasModeOptions = mode === 'poster' || mode === 'invoice';

  const hiddenCount = visibleOrderKeys.filter((k) =>
    customization.hiddenSections.includes(k)
  ).length;

  return (
    <div className="space-y-4 min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="editorial-heading text-2xl sm:text-3xl text-[#1a1816] leading-tight">
            {mode === 'poster'
              ? isBn
                ? 'কাস্টমাইজ ও ডাউনলোড'
                : 'Customize & Export'
              : isBn
              ? 'কাস্টমাইজ ও A4 PDF'
              : 'Customize & Export'}
          </h2>
          <p className="text-xs text-[#635e56] mt-1">
            {isBn
              ? 'রং, ফন্ট, ফ্রেম ও সেকশন সাজিয়ে নিন — সব পরিবর্তন লাইভ দেখাবে।'
              : 'Refine colors, typography, layout, or section order with instant preview.'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onSwitchTemplate && (
            <button
              type="button"
              onClick={onSwitchTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#1a1816] hover:border-[#164e3f] hover:text-[#164e3f] border border-[#e5e0d8] rounded-lg bg-white cursor-pointer whitespace-nowrap transition-colors"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              {L.ui.switchTemplate}
            </button>
          )}
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#635e56] hover:text-[#1a1816] border border-[#e5e0d8] rounded-lg bg-white cursor-pointer whitespace-nowrap transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isBn ? 'রিসেট' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Group 1: Color & Typography */}
      <AccordionSection
        title={isBn ? 'রঙ, ফন্ট ও ঘনত্ব' : 'Color, Typography & Density'}
        summary={`${customization.fontStyle} · ${customization.fontSize} · ${customization.spacing}`}
        isOpen={openGroups.appearance}
        onToggle={() => toggleGroup('appearance')}
      >
        {/* Accent Color */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1a1816]">
              {isBn ? 'প্রধান রঙ' : 'Accent Color'}
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#635e56] cursor-pointer">
              <span>{isBn ? 'নিজের রঙ:' : 'Custom:'}</span>
              <input
                type="color"
                value={customization.accentColor || tpl.accent}
                onChange={(e) => update({ accentColor: e.target.value })}
                className="w-6 h-6 rounded border border-[#d6d0c6] cursor-pointer bg-transparent p-0"
                aria-label="Pick custom accent color"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {COLOR_SWATCHES.map((swatch) => {
              const isSelected = customization.accentColor === swatch.hex;
              const displayHex = swatch.hex || tpl.accent;
              return (
                <button
                  key={swatch.labelEn}
                  type="button"
                  onClick={() => update({ accentColor: swatch.hex })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[#1a1816] text-white border-[#1a1816]'
                      : 'bg-white text-[#1a1816] border-[#e5e0d8] hover:border-[#1a1816]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/50 shrink-0"
                    style={{ backgroundColor: displayHex }}
                  />
                  <span>{isBn ? swatch.labelBn : swatch.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Style, Text Size, Spacing */}
        <div className="grid grid-cols-1 @[480px]:grid-cols-3 gap-3 pt-1">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#1a1816]">
              {isBn ? 'ফন্ট' : 'Font Style'}
            </div>
            <Segmented
              value={customization.fontStyle}
              onSelect={(fontStyle) => update({ fontStyle })}
              options={[
                { id: 'auto', label: isBn ? 'অটো' : 'Auto' },
                { id: 'sans', label: isBn ? 'আধুনিক' : 'Sans' },
                { id: 'serif', label: isBn ? 'ক্লাসিক' : 'Serif' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#1a1816]">
              {isBn ? 'অক্ষরের আকার' : 'Text Size'}
            </div>
            <Segmented
              value={customization.fontSize}
              onSelect={(fontSize) => update({ fontSize })}
              options={[
                { id: 'compact', label: isBn ? 'ছোট' : 'Small' },
                { id: 'standard', label: isBn ? 'মাঝারি' : 'Normal' },
                { id: 'large', label: isBn ? 'বড়' : 'Large' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#1a1816]">
              {isBn ? 'ফাঁকা জায়গা' : 'Spacing'}
            </div>
            <Segmented
              value={customization.spacing}
              onSelect={(spacing) => update({ spacing })}
              options={[
                { id: 'tight', label: isBn ? 'ঘন' : 'Tight' },
                { id: 'balanced', label: isBn ? 'সুষম' : 'Balanced' },
                { id: 'airy', label: isBn ? 'প্রশস্ত' : 'Airy' },
              ]}
            />
          </div>
        </div>
      </AccordionSection>

      {/* Group 2: Mode-Specific Controls (Poster or Invoice) */}
      {hasModeOptions && (
        <AccordionSection
          title={
            mode === 'poster'
              ? isBn
                ? 'পোস্টারের সাইজ ও অপশন'
                : 'Poster Size & Options'
              : isBn
              ? 'ইনভয়েস, স্ট্যাম্প ও মুদ্রা'
              : 'Invoice Stamp, Currency & Blocks'
          }
          summary={
            mode === 'poster'
              ? customization.posterAspectRatio || 'a4-portrait'
              : `${customization.currencySymbol || '৳'} · ${customization.invoiceStamp || 'none'}`
          }
          isOpen={openGroups.modeOptions}
          onToggle={() => toggleGroup('modeOptions')}
        >
          {mode === 'poster' && (
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#635e56]">
                  {isBn ? 'অনুপাত (Aspect Ratio)' : 'Aspect Ratio'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {POSTER_ASPECT_RATIOS.map((spec) => {
                    const active =
                      (customization.posterAspectRatio || 'a4-portrait') === spec.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => update({ posterAspectRatio: spec.id })}
                        className={`px-2.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer truncate transition-colors ${
                          active
                            ? 'bg-[#164e3f] text-white border-[#164e3f]'
                            : 'bg-white text-[#1a1816] border-[#e5e0d8] hover:border-[#1a1816]'
                        }`}
                      >
                        {isBn ? spec.shortBn : spec.shortEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1a1816] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customization.showPriceBanner !== false}
                    onChange={(e) => update({ showPriceBanner: e.target.checked })}
                    className="accent-[#164e3f] w-4 h-4"
                  />
                  {isBn ? 'ভাড়া / সম্মানী ব্যানার দেখান' : 'Show Rent / Honorarium Box'}
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1a1816] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(customization.showTearOffStrips)}
                    onChange={(e) => update({ showTearOffStrips: e.target.checked })}
                    className="accent-[#164e3f] w-4 h-4"
                  />
                  {isBn ? 'কাটার নম্বর স্লিপ' : 'Tear-Off Phone Strips'}
                </label>
              </div>

              {Boolean(customization.showTearOffStrips) && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-[#635e56]">
                    {isBn ? 'স্লিপের সংখ্যা' : 'Tear-Off Tab Count'}
                  </span>
                  <Segmented
                    value={String(customization.tearOffCount ?? 6)}
                    onSelect={(v) => update({ tearOffCount: Number(v) })}
                    options={[
                      { id: '5', label: '5' },
                      { id: '6', label: '6' },
                      { id: '7', label: '7' },
                      { id: '8', label: '8' },
                    ]}
                  />
                </div>
              )}
            </div>
          )}

          {mode === 'invoice' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[#635e56]">
                    {isBn ? 'স্ট্যাম্প / সিল' : 'Status Stamp'}
                  </span>
                  <select
                    value={customization.invoiceStamp || 'none'}
                    onChange={(e) =>
                      update({
                        invoiceStamp: e.target.value as DocCustomization['invoiceStamp'],
                      })
                    }
                    className="sketch-input w-full text-xs bg-white"
                  >
                    <option value="none">{isBn ? 'কোনো সিল নেই' : 'No Stamp'}</option>
                    <option value="paid">{isBn ? 'পরিশোধিত (PAID)' : 'PAID'}</option>
                    <option value="due">{isBn ? 'বকেয়া (DUE)' : 'DUE'}</option>
                    <option value="partial">{isBn ? 'আংশিক পরিশোধিত' : 'PARTIAL PAID'}</option>
                    <option value="quotation">{isBn ? 'কোটেশন' : 'QUOTATION'}</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[#635e56]">
                    {isBn ? 'মুদ্রার চিহ্ন' : 'Currency Symbol'}
                  </span>
                  <select
                    value={customization.currencySymbol || '৳'}
                    onChange={(e) => update({ currencySymbol: e.target.value })}
                    className="sketch-input w-full text-xs bg-white"
                  >
                    <option value="৳">৳ (Bangladeshi Taka)</option>
                    <option value="BDT">BDT</option>
                    <option value="Tk">Tk</option>
                    <option value="$">$ (USD)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="£">£ (GBP)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {[
                  { key: 'showLogo' as const, en: 'Business Logo', bn: 'লোগো দেখান' },
                  { key: 'showUnitCol' as const, en: 'Unit Column', bn: 'একক (Unit) কলাম' },
                  { key: 'showTakaWords' as const, en: 'Taka in Words', bn: 'কথায় টাকা' },
                  { key: 'showPaymentBlock' as const, en: 'bKash / Bank', bn: 'বিকাশ/ব্যাংক বক্স' },
                  { key: 'showCustomerSig' as const, en: 'Customer Sign', bn: 'ক্রেতার স্বাক্ষর' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#1a1816] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={customization[item.key] !== false}
                      onChange={(e) => update({ [item.key]: e.target.checked })}
                      className="accent-[#164e3f] w-4 h-4"
                    />
                    {isBn ? item.bn : item.en}
                  </label>
                ))}
              </div>
            </div>
          )}
        </AccordionSection>
      )}

      {/* Group 3: Page Frame, Photo & Signature */}
      {hasLayoutGroup && (
        <AccordionSection
          title={isBn ? 'ফ্রেম, ছবি ও স্বাক্ষর' : 'Frame, Photo & Signature'}
          summary={
            isBn
              ? 'ছবির আকৃতি, স্বাক্ষর ও বর্ডার সেটিংস'
              : 'Photo shape, signature sizing & page border'
          }
          isOpen={openGroups.layout}
          onToggle={() => toggleGroup('layout')}
        >
          {showBorderControl && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#1a1816]">
                {isBn ? 'পৃষ্ঠার বর্ডার ফ্রেম' : 'Page Frame Style'}
              </div>
              <Segmented
                value={customization.borderStyle || 'default'}
                onSelect={(borderStyle) => update({ borderStyle })}
                options={[
                  { id: 'default', label: isBn ? 'ডিফল্ট' : 'Default' },
                  { id: 'clean', label: isBn ? 'ফ্রেম ছাড়া' : 'Clean' },
                  { id: 'framed', label: isBn ? 'বর্ডার ফ্রেম' : 'Framed' },
                ]}
              />
            </div>
          )}

          {showPhotoControls && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1a1816]">
                  {isBn ? 'ছবির ধরন ও আকার' : 'Photo Framing'}
                </span>
                {hasPhoto && (
                  <button
                    type="button"
                    onClick={onTogglePhoto}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-[#e5e0d8] bg-[#f8f6f1] text-[#1a1816] cursor-pointer whitespace-nowrap"
                  >
                    {showPhoto ? (
                      <Eye className="w-3.5 h-3.5 text-[#164e3f]" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-[#8a5a10]" />
                    )}
                    {showPhoto
                      ? isBn
                        ? 'ছবি চালু'
                        : 'Visible'
                      : isBn
                      ? 'ছবি লুকানো'
                      : 'Hidden'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 @[440px]:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-[#635e56]">
                    {isBn ? 'আকৃতি' : 'Shape'}
                  </div>
                  <Segmented
                    value={customization.photoShape}
                    onSelect={(photoShape) => update({ photoShape })}
                    options={[
                      { id: 'rect', label: isBn ? 'পাসপোর্ট' : 'Passport' },
                      { id: 'rounded', label: isBn ? 'রাউন্ডেড' : 'Rounded' },
                      { id: 'circle', label: isBn ? 'গোল' : 'Circle' },
                    ]}
                  />
                </div>
                {mode !== 'poster' && (
                  <div className="space-y-1">
                    <div className="text-xs text-[#635e56]">
                      {isBn ? 'আকার' : 'Size'}
                    </div>
                    <Segmented
                      value={customization.photoSize}
                      onSelect={(photoSize) => update({ photoSize })}
                      options={[
                        { id: 'sm', label: isBn ? 'ছোট' : 'Small' },
                        { id: 'md', label: isBn ? 'মাঝারি' : 'Medium' },
                        { id: 'lg', label: isBn ? 'বড়' : 'Large' },
                      ]}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {showSignatureControls && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1a1816]">
                  {isBn ? 'স্বাক্ষরের আকার' : 'Signature Size'}
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#164e3f] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customization.showSignatureImage !== false}
                    onChange={(e) => update({ showSignatureImage: e.target.checked })}
                    className="accent-[#164e3f] w-3.5 h-3.5"
                  />
                  {isBn ? 'স্বাক্ষর ছবি দেখান' : 'Show Signature'}
                </label>
              </div>
              <Segmented
                value={customization.signatureSize || 'md'}
                onSelect={(signatureSize) => update({ signatureSize })}
                options={[
                  { id: 'sm', label: isBn ? 'ছোট' : 'Small' },
                  { id: 'md', label: isBn ? 'মাঝারি' : 'Medium' },
                  { id: 'lg', label: isBn ? 'বড়' : 'Large' },
                ]}
              />
            </div>
          )}
        </AccordionSection>
      )}

      {/* Group 4: Section Order & Visibility */}
      <AccordionSection
        title={isBn ? 'সেকশন সাজানো ও লুকানো' : 'Section Order & Visibility'}
        summary={
          hiddenCount > 0
            ? isBn
              ? `${visibleOrderKeys.length}টি সেকশন · ${hiddenCount}টি লুকানো`
              : `${visibleOrderKeys.length} sections · ${hiddenCount} hidden`
            : isBn
            ? `${visibleOrderKeys.length}টি সেকশন সব চালু`
            : `${visibleOrderKeys.length} sections visible`
        }
        isOpen={openGroups.sections}
        onToggle={() => toggleGroup('sections')}
      >
        <div className="divide-y divide-[#f0ece4] border border-[#e5e0d8] rounded-lg bg-white overflow-hidden">
          {visibleOrderKeys.map((key, visibleIdx) => {
            const isHidden = customization.hiddenSections.includes(key);
            return (
              <div
                key={key}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                  isHidden ? 'bg-[#f8f6f1] text-[#8c867c]' : 'text-[#1a1816]'
                }`}
              >
                <span className={`font-medium truncate ${isHidden ? 'line-through' : ''}`}>
                  {sectionLabels[key] || key}
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={visibleIdx === 0}
                    onClick={() => moveSection(visibleIdx, -1)}
                    className="p-1.5 text-[#635e56] hover:text-[#1a1816] disabled:opacity-25 cursor-pointer"
                    aria-label="Move section up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={visibleIdx === visibleOrderKeys.length - 1}
                    onClick={() => moveSection(visibleIdx, 1)}
                    className="p-1.5 text-[#635e56] hover:text-[#1a1816] disabled:opacity-25 cursor-pointer"
                    aria-label="Move section down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSection(key)}
                    className={`p-1.5 rounded cursor-pointer ${
                      isHidden ? 'text-[#b42318]' : 'text-[#164e3f]'
                    }`}
                    aria-label={isHidden ? 'Show section' : 'Hide section'}
                  >
                    {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </AccordionSection>

      {/* Group 5: Custom Sections */}
      <AccordionSection
        title={isBn ? 'কাস্টম সেকশন' : 'Custom Sections'}
        summary={
          customSections.length > 0
            ? isBn
              ? `${customSections.length}টি অতিরিক্ত সেকশন`
              : `${customSections.length} custom block${customSections.length === 1 ? '' : 's'}`
            : isBn
            ? 'অতিরিক্ত তথ্য বা শর্তাবলি যোগ করুন'
            : 'Add optional custom blocks or notes'
        }
        isOpen={openGroups.custom}
        onToggle={() => toggleGroup('custom')}
      >
        <div className="space-y-3">
          {customSections.map((cs) => (
            <div
              key={cs.id}
              className="p-3 bg-[#f8f6f1] border border-[#e5e0d8] rounded-lg space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  className="sketch-input"
                  value={cs.title}
                  onChange={(e) => updateCustomSection(cs.id, { title: e.target.value })}
                  placeholder={isBn ? 'সেকশনের শিরোনাম' : 'Section Title'}
                />
                <button
                  type="button"
                  onClick={() => removeCustomSection(cs.id)}
                  className="p-2 text-[#b42318] hover:bg-[#fef2f2] rounded-lg cursor-pointer shrink-0"
                  aria-label="Remove custom section"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                className="sketch-input"
                value={cs.content}
                onChange={(e) => updateCustomSection(cs.id, { content: e.target.value })}
                placeholder={isBn ? 'বিবরণ লিখুন...' : 'Write details here...'}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={addCustomSection}
            className="w-full py-2.5 px-3 text-xs font-semibold text-[#164e3f] bg-[#eaf3f0]/70 hover:bg-[#eaf3f0] border border-[#164e3f]/25 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {isBn ? 'নতুন কাস্টম সেকশন যোগ করুন' : 'Add Custom Section'}
          </button>
        </div>
      </AccordionSection>
    </div>
  );
}
