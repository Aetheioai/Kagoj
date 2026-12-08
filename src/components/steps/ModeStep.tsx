import React, { useState } from 'react';
import { ArrowRight, FileEdit, FileText, Files, Lock } from 'lucide-react';
import { AppMode, DocLanguage, PageFormat } from '../../types/builder';
import { TEMPLATE_COUNTS } from '../../data/templateCounts';
import { toBanglaDigits } from '../../utils/storage';

import cvIllusImg from '../../assets/images/sketch_cv_workbook_1795659049299.jpg';
import biodataIllusImg from '../../assets/images/sketch_biodata_workbook_1795659049927.jpg';
import jobAppIllusImg from '../../assets/images/sketch_job_app_1795686970565.jpg';
import officeLetterIllusImg from '../../assets/images/sketch_office_letter_1795686971609.jpg';
import posterIllusImg from '../../assets/images/sketch_poster_tolet_1795686972835.jpg';
import invoiceIllusImg from '../../assets/images/sketch_invoice_memo_1795686974554.jpg';

interface ModeStepProps {
  mode: AppMode;
  pageFormat: PageFormat;
  language: DocLanguage;
  draftModes: Record<AppMode, boolean>;
  onOpenTemplatesForMode: (mode: AppMode) => void;
  onResumeDraftForMode: (mode: AppMode) => void;
  onSelectPageFormat: (fmt: PageFormat) => void;
}

type LauncherCategory = 'all' | 'career' | 'family' | 'business' | 'posters';

interface DocCardConfig {
  id: AppMode;
  category: Exclude<LauncherCategory, 'all'>;
  img: string;
  alt: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  metaEn: string;
  metaBn: string;
  imgCover?: boolean;
}

const DOC_CARDS: DocCardConfig[] = [
  {
    id: 'cv',
    category: 'career',
    img: cvIllusImg,
    alt: 'Bangladeshi CV illustration',
    titleEn: 'Bangladeshi CV / Resume',
    titleBn: 'বাংলাদেশি সিভি / রিজিউমি',
    descEn: 'For banks, corporate, NGOs, tech, universities & government roles.',
    descBn: 'ব্যাংক, কর্পোরেট, এনজিও, টেক ও সরকারি চাকরির জন্য।',
    metaEn: '1 & 2-Page A4',
    metaBn: '১ ও ২ পৃষ্ঠা A4',
  },
  {
    id: 'biodata',
    category: 'family',
    img: biodataIllusImg,
    alt: 'Bangladeshi Marriage Biodata illustration',
    titleEn: 'Marriage Biodata',
    titleBn: 'বিবাহের বায়োডাটা',
    descEn: 'Royal, Islamic, Hindu, Christian, Buddhist & modern family layouts.',
    descBn: 'ইসলামিক, সনাতন, খ্রিস্টান, বৌদ্ধ ও আধুনিক পারিবারিক ডিজাইন।',
    metaEn: '1 & 2-Page A4',
    metaBn: '১ ও ২ পৃষ্ঠা A4',
    imgCover: true,
  },
  {
    id: 'job_app',
    category: 'career',
    img: jobAppIllusImg,
    alt: 'Job Application and Cover Letter illustration',
    titleEn: 'Job Application & Cover Letter',
    titleBn: 'চাকরির আবেদনপত্র / কভার লেটার',
    descEn: 'Formal Bangla Borabor & English cover letters with 1-click CV autofill.',
    descBn: 'বরাবর ফরম্যাট ও ইংরেজি কভার লেটার — সিভি থেকে এক ক্লিকে তথ্য বসান।',
    metaEn: 'EN & Formal বাংলা',
    metaBn: 'বাংলা ও ইংরেজি',
  },
  {
    id: 'office_letter',
    category: 'business',
    img: officeLetterIllusImg,
    alt: 'Office Letters and Formal Applications illustration',
    titleEn: 'Office Letters & Dorokhasto',
    titleBn: 'দরখাস্ত ও অফিশিয়াল চিঠি',
    descEn: 'Leave, resignation, bank requests, NOC, school TC & office notices.',
    descBn: 'ছুটি, পদত্যাগ, ব্যাংক আবেদন, এনওসি, টিসি ও অফিস নোটিশ।',
    metaEn: '8 EN/BN presets',
    metaBn: '৮টি প্রস্তুত ড্রাফট',
  },
  {
    id: 'poster',
    category: 'posters',
    img: posterIllusImg,
    alt: 'To-Let and Private Tuition Poster illustration',
    titleEn: 'To-Let & Tuition Posters',
    titleBn: 'টু-লেট ও টিউশন পোস্টার',
    descEn: 'Print & social posters in A4, 1:1, 4:5, 9:16 & 16:9 — PDF & PNG.',
    descBn: 'A4 প্রিন্ট ও ফেসবুক/হোয়াটসঅ্যাপের সব সাইজে (১:১, ৪:৫, ৯:১৬, ১৬:৯) পোস্টার।',
    metaEn: '6 ratios · PDF & PNG',
    metaBn: '৬ সাইজ · PDF ও PNG',
  },
  {
    id: 'invoice',
    category: 'business',
    img: invoiceIllusImg,
    alt: 'Invoice, Cash Memo and Quotation illustration',
    titleEn: 'Invoice, Cash Memo & Quotation',
    titleBn: 'ইনভয়েস, ক্যাশ মেমো ও কোটেশন',
    descEn: 'Auto BDT Taka-in-words, bKash/Nagad/Bank block & copyable template code.',
    descBn: 'অটো কথায় টাকা, বিকাশ/নগদ/ব্যাংক তথ্য ও নিজের অ্যাপের জন্য টেমপ্লেট কোড।',
    metaEn: 'Auto ৳ & Copy Code',
    metaBn: 'অটো ৳ ও কোড কপি',
  },
];

const CATEGORY_FILTERS: Array<{ id: LauncherCategory; en: string; bn: string }> = [
  { id: 'all', en: 'All (6)', bn: 'সব (৬টি)' },
  { id: 'career', en: 'Career', bn: 'ক্যারিয়ার' },
  { id: 'family', en: 'Family', bn: 'পরিবার' },
  { id: 'business', en: 'Office & Business', bn: 'অফিস ও ব্যবসা' },
  { id: 'posters', en: 'Posters', bn: 'পোস্টার' },
];

export function ModeStep({
  mode,
  pageFormat,
  language,
  draftModes,
  onOpenTemplatesForMode,
  onResumeDraftForMode,
  onSelectPageFormat,
}: ModeStepProps) {
  const isBn = language === 'bn';
  const [filter, setFilter] = useState<LauncherCategory>('all');

  const visibleCards =
    filter === 'all' ? DOC_CARDS : DOC_CARDS.filter((c) => c.category === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-11 space-y-7 sm:space-y-9">
      {/* Editorial Studio Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="editorial-heading text-3xl sm:text-5xl font-bold text-[#1a1816] leading-[1.12] tracking-tight">
          {isBn ? 'আজ কী তৈরি করতে চান?' : 'What are you creating today?'}
        </h1>
        <p className="text-sm sm:text-[15px] text-[#635e56] leading-relaxed">
          {isBn
            ? 'বাংলাদেশের ৬টি জরুরি ডকুমেন্টের জন্য ১১৯টি প্রিন্ট-রেডি টেমপ্লেট। সরাসরি টেমপ্লেট বেছে নিয়ে A4 PDF তৈরি করুন।'
            : '119 print-ready templates across 6 Bangladeshi document builders. Pick a document to browse templates and export crisp A4 PDFs.'}
        </p>
        <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#164e3f] pt-0.5">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>
            {isBn
              ? '১০০% আপনার ব্রাউজারে সংরক্ষিত — কোনো অ্যাকাউন্ট বা সার্ভার আপলোড নেই'
              : '100% browser-local privacy — no account, no server uploads'}
          </span>
        </div>
      </div>

      {/* Clean Filter & Format Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#f0ece4] border border-[#e5e0d8] rounded-xl max-w-full overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label={isBn ? 'ডকুমেন্ট ক্যাটাগরি' : 'Document categories'}
        >
          {CATEGORY_FILTERS.map((cat) => {
            const active = filter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(cat.id)}
                className={`px-3.5 py-1.5 min-h-[34px] text-xs sm:text-[13px] font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-[#1a1816] shadow-xs'
                    : 'text-[#635e56] hover:text-[#1a1816]'
                }`}
              >
                {isBn ? cat.bn : cat.en}
              </button>
            );
          })}
        </div>

        {/* Compact 1-Page / 2-Page preference for CV & Biodata */}
        <div className="inline-flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-[#635e56] whitespace-nowrap">
            {isBn ? 'সিভি ও বায়োডাটা:' : 'CV & Biodata:'}
          </span>
          <div className="inline-flex p-0.5 bg-[#f0ece4] border border-[#e5e0d8] rounded-lg">
            <button
              type="button"
              onClick={() => onSelectPageFormat('1-page')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                pageFormat === '1-page'
                  ? 'bg-white text-[#1a1816] shadow-xs'
                  : 'text-[#635e56] hover:text-[#1a1816]'
              }`}
            >
              <FileText className="w-3 h-3" />
              {isBn ? '১ পৃষ্ঠা' : '1-Page'}
            </button>
            <button
              type="button"
              onClick={() => onSelectPageFormat('2-page')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                pageFormat === '2-page'
                  ? 'bg-white text-[#1a1816] shadow-xs'
                  : 'text-[#635e56] hover:text-[#1a1816]'
              }`}
            >
              <Files className="w-3 h-3" />
              {isBn ? '২ পৃষ্ঠা' : '2-Page'}
            </button>
          </div>
        </div>
      </div>

      {/* Clean 6-Card Studio Grid — Direct 1-Click Entry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {visibleCards.map((card) => {
          const isCurrent = mode === card.id;
          const hasDraft = Boolean(draftModes[card.id]);
          const tplCount = TEMPLATE_COUNTS[card.id];

          return (
            <article
              key={card.id}
              onClick={() => onOpenTemplatesForMode(card.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenTemplatesForMode(card.id);
                }
              }}
              role="button"
              tabIndex={0}
              className={`group text-left bg-white rounded-xl border p-4 sm:p-5 cursor-pointer transition-all flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164e3f]/35 ${
                isCurrent
                  ? 'border-[#164e3f]/65 shadow-[0_1px_2px_rgba(26,24,22,0.06)]'
                  : 'border-[#e5e0d8] hover:border-[#1a1816] hover:shadow-[0_4px_14px_rgba(26,24,22,0.06)]'
              }`}
            >
              {/* Clean Paper Artwork Frame */}
              <div className="h-28 sm:h-32 w-full mb-4 overflow-hidden flex items-center justify-center rounded-lg bg-[#f8f6f1] border border-[#eee9e0]">
                <img
                  src={card.img}
                  alt={card.alt}
                  width={640}
                  height={478}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={
                    card.imgCover
                      ? 'h-full w-full object-cover scale-105 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.08]'
                      : 'h-full w-full object-contain mix-blend-multiply p-2.5 transition-transform duration-300 group-hover:scale-[1.03]'
                  }
                />
              </div>

              {/* Card Body */}
              <div className="flex-1">
                <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1a1816] leading-snug tracking-tight group-hover:text-[#164e3f] transition-colors">
                  {isBn ? card.titleBn : card.titleEn}
                </h2>
                <p className="text-[13px] text-[#635e56] mt-1.5 leading-relaxed">
                  {isBn ? card.descBn : card.descEn}
                </p>
              </div>

              {/* Unboxed Metadata & Action Row */}
              <div className="mt-4 pt-3 border-t border-[#efeae2] flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#635e56] tabular-nums">
                  {isBn
                    ? `${toBanglaDigits(tplCount)}টি টেমপ্লেট · ${card.metaBn}`
                    : `${tplCount} templates · ${card.metaEn}`}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  {hasDraft && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onResumeDraftForMode(card.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] rounded-md text-xs font-semibold bg-[#eaf3f0] text-[#164e3f] hover:bg-[#dcebe5] cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <FileEdit className="w-3 h-3" />
                      {isBn ? 'খসড়া' : 'Resume'}
                    </button>
                  )}
                  <span
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#635e56] group-hover:text-[#164e3f] group-hover:bg-[#eaf3f0] transition-colors"
                    aria-hidden="true"
                  >
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
