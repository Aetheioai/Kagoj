import React from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Code2,
  ExternalLink,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Scale,
  Stethoscope,
} from 'lucide-react';
import {
  CVData,
  DEFAULT_CV_SECTION_ORDER,
  DocCustomization,
  DocLanguage,
  PageFormat,
} from '../../types/builder';
import { LABELS } from '../../data/i18n';
import { getTemplateById } from '../../data/templates';
import { formatDisplayDate, hasText, splitLines, tintHex } from '../../utils/storage';
import { MonogramSeal } from './Ornaments';

interface CVRendererProps {
  data: CVData;
  templateId: string;
  language: DocLanguage;
  customization?: DocCustomization;
  pageFormat?: PageFormat;
}

const DISPLAY_SERIF = '"Cormorant Garamond", "Noto Serif Bengali", Georgia, serif';

type ContactKind = 'phone' | 'email' | 'address' | 'portfolio';

interface ContactItem {
  kind: ContactKind;
  label: string;
  value: string;
}

type TitleStyle =
  | 'gold-rule'
  | 'double'
  | 'editorial-kicker'
  | 'accent-pill-bar'
  | 'underline'
  | 'mono'
  | 'centered-serif'
  | 'left-rail'
  | 'pill-tag';

type ExpVariant = 'standard' | 'timeline' | 'accent-bar' | 'card';

export const CVTemplateRenderer = React.memo(function CVTemplateRenderer({
  data,
  templateId,
  language,
  customization,
  pageFormat = '2-page',
}: CVRendererProps) {
  const L = LABELS[language];
  const meta = getTemplateById('cv', templateId);
  const isOnePage = pageFormat === '1-page';

  const hasCustomAccent = Boolean(customization?.accentColor);
  const accent = hasCustomAccent ? customization!.accentColor : meta.accent;
  const secondary = hasCustomAccent ? tintHex(accent, 0.07) : meta.secondary;
  const accentSoft = tintHex(accent, 0.12);

  const fontStyle = customization?.fontStyle ?? 'auto';
  const useSerif = fontStyle === 'serif' || (fontStyle === 'auto' && Boolean(meta.serif));

  const fontSize = customization?.fontSize ?? 'standard';
  const baseFontScale = fontSize === 'compact' ? 0.92 : fontSize === 'large' ? 1.08 : 1;
  const fontScale = isOnePage ? baseFontScale * 0.92 : baseFontScale;
  const fs = (px: number) => `${(px * fontScale).toFixed(1)}px`;

  const spacing = customization?.spacing ?? 'balanced';
  const sectionGapClass = isOnePage
    ? spacing === 'airy'
      ? 'space-y-3.5'
      : 'space-y-2.5'
    : spacing === 'tight'
    ? 'space-y-3.5'
    : spacing === 'airy'
    ? 'space-y-6'
    : 'space-y-4.5';

  const pagePadY = isOnePage
    ? spacing === 'airy'
      ? 28
      : 22
    : spacing === 'tight'
    ? 30
    : spacing === 'airy'
    ? 44
    : 36;
  const pagePadX = isOnePage
    ? spacing === 'airy'
      ? 38
      : 32
    : spacing === 'tight'
    ? 34
    : spacing === 'airy'
    ? 48
    : 42;

  const photoShape = customization?.photoShape ?? 'rect';
  const photoSize = customization?.photoSize ?? 'md';
  const photoScale = isOnePage ? 0.84 : 1;
  const photoRadius =
    photoShape === 'circle' ? '9999px' : photoShape === 'rounded' ? '10px' : '2px';
  const rawPhotoDims =
    photoShape === 'circle'
      ? photoSize === 'sm'
        ? { width: 82, height: 82 }
        : photoSize === 'lg'
        ? { width: 114, height: 114 }
        : { width: 96, height: 96 }
      : photoSize === 'sm'
      ? { width: 78, height: 96 }
      : photoSize === 'lg'
      ? { width: 110, height: 136 }
      : { width: 94, height: 116 };
  const photoDims = {
    width: Math.round(rawPhotoDims.width * photoScale),
    height: Math.round(rawPhotoDims.height * photoScale),
  };

  const hidden = new Set(customization?.hiddenSections ?? []);
  const isShown = (key: string) => !hidden.has(key);

  const showPhoto = Boolean(data.showPhoto && hasText(data.photo));
  const education = data.education.filter(
    (e) => hasText(e.examTitle) || hasText(e.institution) || hasText(e.result)
  );
  const experience = data.experience.filter(
    (e) => hasText(e.role) || hasText(e.organization) || hasText(e.bullets)
  );
  const projects = data.projects.filter((p) => hasText(p.title) || hasText(p.description));
  const trainings = data.trainings.filter((t) => hasText(t.title) || hasText(t.organization));
  const references = data.references.filter((r) => hasText(r.name) || hasText(r.organization));
  const customSections = (data.customSections || []).filter(
    (c) => hasText(c.title) || hasText(c.content)
  );

  const personalRows: Array<[string, string]> = (
    isOnePage
      ? [
          [
            L.dateOfBirth,
            data.personalInfo.dateOfBirth
              ? formatDisplayDate(data.personalInfo.dateOfBirth, language)
              : '',
          ],
          [L.bloodGroup, data.personalInfo.bloodGroup],
          [L.permanentAddress, data.personalInfo.permanentAddress],
        ]
      : [
          [L.fatherName, data.personalInfo.fatherName],
          [L.motherName, data.personalInfo.motherName],
          [
            L.dateOfBirth,
            data.personalInfo.dateOfBirth
              ? formatDisplayDate(data.personalInfo.dateOfBirth, language)
              : '',
          ],
          [L.nationality, data.personalInfo.nationality],
          [L.religion, data.personalInfo.religion],
          [L.maritalStatus, data.personalInfo.maritalStatus],
          [L.gender, data.personalInfo.gender],
          [L.bloodGroup, data.personalInfo.bloodGroup],
          [L.nidNumber, data.personalInfo.nidNumber],
          [L.permanentAddress, data.personalInfo.permanentAddress],
        ]
  ).filter(([, val]) => hasText(val)) as Array<[string, string]>;

  const hasSkills =
    hasText(data.technicalSkills) || hasText(data.softwareTools) || hasText(data.languages);
  const hasDeclaration = !isOnePage && (hasText(data.declaration) || hasText(data.signatureName));

  const contactItems: ContactItem[] = [
    hasText(data.phone) ? { kind: 'phone', label: L.phone, value: data.phone } : null,
    hasText(data.email) ? { kind: 'email', label: L.email, value: data.email } : null,
    hasText(data.presentAddress)
      ? { kind: 'address', label: L.presentAddress, value: data.presentAddress }
      : null,
    hasText(data.portfolioLink)
      ? { kind: 'portfolio', label: L.portfolio, value: data.portfolioLink }
      : null,
  ].filter(Boolean) as ContactItem[];

  const displayName = data.fullName || (language === 'bn' ? 'আপনার নাম' : 'Your Full Name');

  const formatResult = (result: string, scale: string) => {
    if (!hasText(result)) return '';
    if (hasText(scale)) return `${result} / ${scale}`;
    return result;
  };

  const renderContactIcon = (kind: ContactKind, color: string, size = 11.5) => {
    const props = { size, style: { color }, className: 'shrink-0', 'aria-hidden': true as const };
    if (kind === 'phone') return <Phone {...props} />;
    if (kind === 'email') return <Mail {...props} />;
    if (kind === 'address') return <MapPin {...props} />;
    return <Globe {...props} />;
  };

  const renderContactPills = (
    variant: 'light' | 'dark' | 'outline' | 'plain' = 'light',
    iconColor = accent
  ) => {
    if (contactItems.length === 0) return null;
    if (variant === 'plain') {
      return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-neutral-700" style={{ fontSize: fs(10.6) }}>
          {contactItems.map((c) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              {renderContactIcon(c.kind, iconColor)}
              <span className="break-all">{c.value}</span>
            </span>
          ))}
        </div>
      );
    }
    if (variant === 'dark') {
      return (
        <div className="flex flex-wrap gap-1.5" style={{ fontSize: fs(10.3) }}>
          {contactItems.map((c) => (
            <span
              key={c.label}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/20 bg-white/10 text-white/95"
            >
              {renderContactIcon(c.kind, iconColor, 11)}
              <span className="break-all">{c.value}</span>
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className="flex flex-wrap gap-1.5" style={{ fontSize: fs(10.3) }}>
        {contactItems.map((c) => (
          <span
            key={c.label}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-neutral-800"
            style={{
              backgroundColor: variant === 'outline' ? '#ffffff' : secondary,
              borderColor: `${accent}28`,
            }}
          >
            {renderContactIcon(c.kind, iconColor, 11)}
            <span className="break-all">{c.value}</span>
          </span>
        ))}
      </div>
    );
  };

  const renderPhoto = (borderColor = '#cbd5e1', outerFrame = false) => {
    if (!showPhoto) return null;
    const img = (
      <img
        src={data.photo}
        alt={data.fullName || 'Candidate'}
        referrerPolicy="no-referrer"
        className="object-cover object-top shrink-0 block"
        style={{
          width: `${photoDims.width}px`,
          height: `${photoDims.height}px`,
          borderRadius: photoRadius,
          border: outerFrame ? 'none' : `1.5px solid ${borderColor}`,
        }}
      />
    );
    if (!outerFrame) return img;
    return (
      <div
        className="p-1 bg-white shrink-0 shadow-xs"
        style={{
          border: `1.5px solid ${borderColor}`,
          borderRadius:
            photoShape === 'circle' ? '9999px' : photoShape === 'rounded' ? '12px' : '2px',
        }}
      >
        {img}
      </div>
    );
  };

  // =========================================================================
  // SHARED SECTION CONTENT RENDERERS
  // =========================================================================

  const renderEducationTable = (style: 'institutional' | 'editorial' | 'mono' = 'editorial') => {
    if (education.length === 0) return null;

    if (style === 'editorial') {
      return (
        <table className="w-full border-collapse text-left" style={{ fontSize: fs(11.1) }}>
          <thead>
            <tr
              style={{
                borderTop: `1.5px solid ${accent}`,
                borderBottom: `1px solid ${accent}45`,
                backgroundColor: secondary,
              }}
            >
              <th className="py-2 px-2.5 font-bold" style={{ color: accent }}>
                {L.examDegree}
              </th>
              <th className="py-2 px-2.5 font-bold" style={{ color: accent }}>
                {L.groupMajor}
              </th>
              <th className="py-2 px-2.5 font-bold" style={{ color: accent }}>
                {L.institution}
              </th>
              <th className="py-2 px-2.5 font-bold text-center whitespace-nowrap" style={{ color: accent }}>
                {L.passingYear}
              </th>
              <th className="py-2 px-2.5 font-bold text-right whitespace-nowrap" style={{ color: accent }}>
                {L.resultGpa}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {education.map((edu, idx) => (
              <tr
                key={edu.id}
                className="a4-avoid-break"
                style={{ backgroundColor: idx % 2 === 1 ? '#fafafa' : '#ffffff' }}
              >
                <td className="py-2 px-2.5 font-semibold text-neutral-950">{edu.examTitle}</td>
                <td className="py-2 px-2.5 text-neutral-700">{edu.groupOrMajor}</td>
                <td className="py-2 px-2.5 text-neutral-800">
                  <div>{edu.institution}</div>
                  {hasText(edu.boardOrUniversity) &&
                    edu.boardOrUniversity !== edu.institution && (
                      <div className="text-neutral-500" style={{ fontSize: fs(10) }}>
                        {edu.boardOrUniversity}
                      </div>
                    )}
                </td>
                <td className="py-2 px-2.5 text-center tabular-nums text-neutral-700">
                  {edu.passingYear}
                </td>
                <td
                  className="py-2 px-2.5 text-right tabular-nums font-bold"
                  style={{ color: accent }}
                >
                  {formatResult(edu.result, edu.scale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    const isMonoTable = style === 'mono';
    return (
      <table className="w-full border-collapse text-left" style={{ fontSize: fs(11) }}>
        <thead>
          <tr
            style={{
              backgroundColor: isMonoTable ? '#ffffff' : secondary,
              borderTop: `2px solid ${isMonoTable ? '#111111' : accent}`,
              borderBottom: `1.5px solid ${isMonoTable ? '#111111' : accent}`,
            }}
          >
            <th className="py-2 px-2 font-bold border-x border-neutral-300" style={{ color: isMonoTable ? '#111' : accent }}>
              {L.examDegree}
            </th>
            <th className="py-2 px-2 font-bold border-x border-neutral-300" style={{ color: isMonoTable ? '#111' : accent }}>
              {L.groupMajor}
            </th>
            <th className="py-2 px-2 font-bold border-x border-neutral-300" style={{ color: isMonoTable ? '#111' : accent }}>
              {L.institution}
            </th>
            <th className="py-2 px-2 font-bold border-x border-neutral-300" style={{ color: isMonoTable ? '#111' : accent }}>
              {L.boardUniversity}
            </th>
            <th className="py-2 px-2 font-bold border-x border-neutral-300 text-center whitespace-nowrap" style={{ color: isMonoTable ? '#111' : accent }}>
              {L.passingYear}
            </th>
            <th className="py-2 px-2 font-bold border-x border-neutral-300 text-center whitespace-nowrap" style={{ color: isMonoTable ? '#111' : accent }}>
              {L.resultGpa}
            </th>
          </tr>
        </thead>
        <tbody>
          {education.map((edu, idx) => (
            <tr
              key={edu.id}
              className="a4-avoid-break border-b border-neutral-300"
              style={{ backgroundColor: !isMonoTable && idx % 2 === 1 ? '#fafafa' : '#ffffff' }}
            >
              <td className="py-2 px-2 border-x border-neutral-300 font-semibold text-neutral-950">
                {edu.examTitle}
              </td>
              <td className="py-2 px-2 border-x border-neutral-300 text-neutral-800">
                {edu.groupOrMajor}
              </td>
              <td className="py-2 px-2 border-x border-neutral-300 text-neutral-800">
                {edu.institution}
              </td>
              <td className="py-2 px-2 border-x border-neutral-300 text-neutral-700">
                {edu.boardOrUniversity}
              </td>
              <td className="py-2 px-2 border-x border-neutral-300 text-center tabular-nums text-neutral-800">
                {edu.passingYear}
              </td>
              <td className="py-2 px-2 border-x border-neutral-300 text-center tabular-nums font-bold text-neutral-950">
                {formatResult(edu.result, edu.scale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const renderEducationList = (timeline = false) => {
    if (education.length === 0) return null;
    return (
      <div
        className={timeline ? 'relative pl-5 space-y-3 border-l-2 ml-1.5' : 'space-y-3'}
        style={timeline ? { borderColor: `${accent}35` } : undefined}
      >
        {education.map((edu) => (
          <div key={edu.id} className="a4-avoid-break relative">
            {timeline && (
              <span
                className="w-2.5 h-2.5 rounded-full absolute -left-[26px] top-1.5 ring-3 ring-white"
                style={{ backgroundColor: accent }}
              />
            )}
            <div className="flex items-baseline justify-between gap-3">
              <div className="font-bold text-neutral-950" style={{ fontSize: fs(12) }}>
                {edu.examTitle}
                {hasText(edu.groupOrMajor) && (
                  <span className="font-normal text-neutral-600"> — {edu.groupOrMajor}</span>
                )}
              </div>
              {hasText(edu.passingYear) && (
                <span
                  className="font-semibold tabular-nums shrink-0 px-2 py-0.5 rounded"
                  style={{
                    fontSize: fs(10.2),
                    backgroundColor: timeline ? secondary : 'transparent',
                    color: timeline ? accent : '#525252',
                  }}
                >
                  {edu.passingYear}
                </span>
              )}
            </div>
            <div
              className="flex items-baseline justify-between gap-3 text-neutral-700 mt-0.5"
              style={{ fontSize: fs(11.1) }}
            >
              <span>{[edu.institution, edu.boardOrUniversity].filter(hasText).join(' · ')}</span>
              {hasText(edu.result) && (
                <span className="font-bold tabular-nums shrink-0" style={{ color: accent }}>
                  {formatResult(edu.result, edu.scale)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderExperience = (variant: ExpVariant = 'standard') => {
    if (experience.length === 0) return null;
    const isTimeline = variant === 'timeline';
    const isAccentBar = variant === 'accent-bar';
    const isCard = variant === 'card';

    return (
      <div
        className={
          isTimeline
            ? 'relative pl-5 space-y-4 border-l-2 ml-1.5'
            : isCard
            ? 'space-y-3'
            : 'space-y-3.5'
        }
        style={isTimeline ? { borderColor: `${accent}35` } : undefined}
      >
        {experience.map((exp) => {
          const bullets = splitLines(exp.bullets);
          return (
            <div
              key={exp.id}
              className={`a4-avoid-break relative ${
                isAccentBar
                  ? 'pl-3.5 border-l-2'
                  : isCard
                  ? 'p-3.5 rounded-lg border bg-white'
                  : ''
              }`}
              style={
                isAccentBar
                  ? { borderColor: `${accent}45` }
                  : isCard
                  ? { borderColor: `${accent}22` }
                  : undefined
              }
            >
              {isTimeline && (
                <span
                  className="w-3 h-3 rounded-full absolute -left-[27px] top-1 ring-3 ring-white"
                  style={{ backgroundColor: accent }}
                />
              )}
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-bold text-neutral-950" style={{ fontSize: fs(12.4) }}>
                  {exp.role}
                </div>
                {hasText(exp.duration) && (
                  <div
                    className="font-semibold tabular-nums shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded"
                    style={{
                      fontSize: fs(10.3),
                      backgroundColor: isTimeline || isCard || isAccentBar ? secondary : 'transparent',
                      color: isTimeline || isCard || isAccentBar ? accent : '#525252',
                    }}
                  >
                    {(isTimeline || isCard) && <Calendar size={10} aria-hidden="true" />}
                    <span>{exp.duration}</span>
                  </div>
                )}
              </div>
              {(hasText(exp.organization) || hasText(exp.location)) && (
                <div
                  className="font-semibold mt-0.5"
                  style={{ color: accent, fontSize: fs(11.3) }}
                >
                  {[exp.organization, exp.location].filter(hasText).join(' · ')}
                </div>
              )}
              {bullets.length > 0 && (
                <ul
                  className="mt-1.5 space-y-1 list-disc pl-4 leading-[1.52] text-neutral-700"
                  style={{ fontSize: fs(11.2) }}
                >
                  {bullets.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderSkills = (modeStyle: 'rows' | 'matrix' | 'chips' = 'rows') => {
    if (!hasSkills) return null;
    const rows = [
      hasText(data.technicalSkills) ? { label: L.technicalSkills, value: data.technicalSkills } : null,
      hasText(data.softwareTools) ? { label: L.softwareTools, value: data.softwareTools } : null,
      hasText(data.languages) ? { label: L.languages, value: data.languages } : null,
    ].filter(Boolean) as Array<{ label: string; value: string }>;

    if (modeStyle === 'chips') {
      return (
        <div className="space-y-2.5" style={{ fontSize: fs(11) }}>
          {rows.map((r) => {
            const parts = r.value
              .split(/[,;]+/)
              .map((s) => s.trim())
              .filter(Boolean);
            return (
              <div key={r.label} className="a4-avoid-break">
                <div
                  className="font-bold uppercase tracking-wider mb-1"
                  style={{ color: accent, fontSize: fs(9.8) }}
                >
                  {r.label}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {parts.map((item, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 border text-neutral-800 font-medium"
                      style={{
                        backgroundColor: secondary,
                        borderColor: `${accent}30`,
                        borderRadius: '5px',
                        fontSize: fs(10.6),
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (modeStyle === 'matrix') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" style={{ fontSize: fs(11) }}>
          {rows.map((r) => (
            <div
              key={r.label}
              className="p-3 border rounded-md a4-avoid-break"
              style={{
                backgroundColor: secondary,
                borderColor: `${accent}26`,
                borderTop: `2.5px solid ${accent}`,
              }}
            >
              <div className="font-bold mb-1" style={{ color: accent, fontSize: fs(10.5) }}>
                {r.label}
              </div>
              <div className="text-neutral-800 leading-relaxed">{r.value}</div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-1.5 leading-[1.52]" style={{ fontSize: fs(11.3) }}>
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[175px_1fr] gap-3 a4-avoid-break">
            <span className="font-bold text-neutral-900">{r.label}</span>
            <span className="text-neutral-700">{r.value}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderProjects = (gridCards = false) => {
    if (projects.length === 0) return null;
    if (gridCards && projects.length > 1) {
      return (
        <div className="grid grid-cols-2 gap-3" style={{ fontSize: fs(11) }}>
          {projects.map((p) => (
            <div
              key={p.id}
              className="a4-avoid-break p-3 rounded-md border bg-white flex flex-col justify-between"
              style={{ borderColor: `${accent}28`, borderLeft: `3px solid ${accent}` }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-neutral-950 leading-snug">{p.title}</span>
                  {hasText(p.year) && (
                    <span
                      className="tabular-nums font-semibold shrink-0 px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: secondary, color: accent, fontSize: fs(9.8) }}
                    >
                      {p.year}
                    </span>
                  )}
                </div>
                {hasText(p.subtitle) && (
                  <div className="text-neutral-500 font-medium mt-0.5" style={{ fontSize: fs(10.2) }}>
                    {p.subtitle}
                  </div>
                )}
                {hasText(p.description) && (
                  <p className="text-neutral-700 mt-1.5 leading-[1.45]">{p.description}</p>
                )}
              </div>
              {hasText(p.link) && (
                <div
                  className="mt-2 pt-1.5 border-t border-neutral-100 font-medium inline-flex items-center gap-1 break-all"
                  style={{ color: accent, fontSize: fs(10.2) }}
                >
                  <ExternalLink size={10} className="shrink-0" aria-hidden="true" />
                  <span>{p.link}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-2.5" style={{ fontSize: fs(11.3) }}>
        {projects.map((p) => (
          <div key={p.id} className="a4-avoid-break">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-bold text-neutral-950">
                {p.title}
                {hasText(p.subtitle) && (
                  <span className="font-normal text-neutral-600"> — {p.subtitle}</span>
                )}
              </span>
              {hasText(p.year) && (
                <span className="tabular-nums font-medium text-neutral-500 shrink-0" style={{ fontSize: fs(10.6) }}>
                  {p.year}
                </span>
              )}
            </div>
            {hasText(p.description) && (
              <p className="text-neutral-700 mt-0.5 leading-[1.48]">{p.description}</p>
            )}
            {hasText(p.link) && (
              <p className="mt-0.5 font-medium inline-flex items-center gap-1" style={{ color: accent, fontSize: fs(10.6) }}>
                <ExternalLink size={10} className="shrink-0" aria-hidden="true" />
                <span>{p.link}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderTrainings = () => {
    if (trainings.length === 0) return null;
    return (
      <ul className="space-y-1.5" style={{ fontSize: fs(11.3) }}>
        {trainings.map((t) => (
          <li key={t.id} className="a4-avoid-break flex items-baseline justify-between gap-3">
            <div>
              <span className="font-bold text-neutral-900">{t.title}</span>
              {hasText(t.organization) && (
                <span className="text-neutral-700"> · {t.organization}</span>
              )}
              {hasText(t.duration) && (
                <span className="text-neutral-500"> ({t.duration})</span>
              )}
            </div>
            {hasText(t.year) && (
              <span className="tabular-nums font-medium text-neutral-500 shrink-0" style={{ fontSize: fs(10.6) }}>
                {t.year}
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  };

  const renderPersonalInfo = (twoCol = false) => {
    if (personalRows.length === 0) return null;
    if (isOnePage) {
      return (
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-1 text-neutral-800 a4-avoid-break"
          style={{ fontSize: fs(10.6) }}
        >
          {personalRows.map(([k, v]) => (
            <div key={k}>
              <span className="font-semibold text-neutral-600">{k}: </span>
              <span className="font-medium text-neutral-950">{v}</span>
            </div>
          ))}
        </div>
      );
    }
    if (twoCol) {
      return (
        <div className="grid grid-cols-2 gap-x-8 gap-y-1.5" style={{ fontSize: fs(11.1) }}>
          {personalRows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[125px_1fr] gap-2 a4-avoid-break leading-[1.45]">
              <span className="font-semibold text-neutral-600">{k}</span>
              <span className="text-neutral-950 font-medium">{v}</span>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="space-y-1" style={{ fontSize: fs(11.3) }}>
        {personalRows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[175px_12px_1fr] a4-avoid-break leading-[1.48]">
            <span className="font-semibold text-neutral-700">{k}</span>
            <span className="text-neutral-400">:</span>
            <span className="text-neutral-950">{v}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderReferences = (cardStyle = false) => {
    if (references.length === 0) return null;
    return (
      <div
        className={`grid gap-4 ${references.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}
        style={{ fontSize: fs(11.1) }}
      >
        {references.map((r) => (
          <div
            key={r.id}
            className={`a4-avoid-break leading-[1.5] ${
              cardStyle ? 'p-3 rounded-md border bg-white' : ''
            }`}
            style={cardStyle ? { borderColor: `${accent}25` } : undefined}
          >
            <div className="font-bold text-neutral-950">{r.name}</div>
            {hasText(r.designation) && <div className="text-neutral-800">{r.designation}</div>}
            {hasText(r.organization) && (
              <div className="font-medium" style={{ color: accent }}>
                {r.organization}
              </div>
            )}
            {hasText(r.phone) && (
              <div className="text-neutral-600 tabular-nums mt-0.5">
                {L.phone}: {r.phone}
              </div>
            )}
            {hasText(r.email) && (
              <div className="text-neutral-600">
                {L.email}: {r.email}
              </div>
            )}
            {hasText(r.relationship) && (
              <div className="text-neutral-500 italic" style={{ fontSize: fs(10.3) }}>
                {r.relationship}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderDeclaration = () => {
    if (!hasDeclaration) return null;
    const sigSize = customization?.signatureSize ?? 'md';
    const sigH = sigSize === 'sm' ? 32 : sigSize === 'lg' ? 54 : 42;
    const showSigImg =
      customization?.showSignatureImage !== false && hasText(data.signatureImage);
    return (
      <div data-pdf-block="true" className="a4-avoid-break leading-[1.52]" style={{ fontSize: fs(11.2) }}>
        {hasText(data.declaration) && <p className="text-neutral-700">{data.declaration}</p>}
        <div className="mt-5 flex items-end justify-between gap-6">
          <div className="text-neutral-700">
            {hasText(data.declarationDate) && (
              <div>
                <span className="font-semibold text-neutral-900">{L.date}:</span> {data.declarationDate}
              </div>
            )}
          </div>
          <div className="text-center min-w-[185px]">
            {showSigImg && (
              <div className="flex justify-center mb-1">
                <img
                  src={data.signatureImage}
                  alt="Signature"
                  referrerPolicy="no-referrer"
                  style={{ height: `${sigH}px` }}
                  className="w-auto max-w-[175px] object-contain"
                />
              </div>
            )}
            <div className="border-t border-neutral-800 pt-1.5 font-bold text-neutral-950">
              {hasText(data.signatureName) ? data.signatureName : L.signature}
            </div>
            {hasText(data.signatureName) && (
              <div className="text-neutral-500" style={{ fontSize: fs(10) }}>
                {L.signature}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const SectionHeading = ({ title, style }: { title: string; style: TitleStyle }) => {
    if (style === 'gold-rule') {
      return (
        <div className="flex items-center gap-3 mb-2.5">
          <h2
            className="font-bold uppercase tracking-[0.13em] whitespace-nowrap"
            style={{ color: accent, fontSize: fs(11.3) }}
          >
            {title}
          </h2>
          <div className="h-[1.5px] flex-1" style={{ backgroundColor: '#c9a14a' }} />
        </div>
      );
    }
    if (style === 'double') {
      return (
        <h2
          className="font-bold uppercase tracking-[0.09em] py-1.5 px-3 mb-2.5 border-y"
          style={{
            color: accent,
            borderTopColor: accent,
            borderTopWidth: '2px',
            borderBottomColor: `${accent}45`,
            backgroundColor: secondary,
            fontSize: fs(11.3),
          }}
        >
          {title}
        </h2>
      );
    }
    if (style === 'centered-serif') {
      return (
        <div className="flex items-center gap-3 mb-2.5">
          <div className="h-[1px] flex-1" style={{ backgroundColor: `${accent}40` }} />
          <h2
            className="font-bold uppercase tracking-[0.15em] whitespace-nowrap"
            style={{ color: accent, fontSize: fs(11.6) }}
          >
            {title}
          </h2>
          <div className="h-[1px] flex-1" style={{ backgroundColor: `${accent}40` }} />
        </div>
      );
    }
    if (style === 'accent-pill-bar') {
      return (
        <div className="flex items-center gap-2.5 mb-2.5">
          <span
            className="w-1.5 h-4 rounded-full shrink-0"
            style={{ backgroundColor: accent }}
          />
          <h2
            className="font-bold uppercase tracking-[0.09em]"
            style={{ color: accent, fontSize: fs(11.5) }}
          >
            {title}
          </h2>
          <div className="h-[1px] flex-1" style={{ backgroundColor: `${accent}25` }} />
        </div>
      );
    }
    if (style === 'pill-tag') {
      return (
        <div className="flex items-center gap-2.5 mb-2.5">
          <span
            className="px-2.5 py-0.5 rounded font-bold uppercase tracking-[0.09em] text-white"
            style={{ backgroundColor: accent, fontSize: fs(10.4) }}
          >
            {title}
          </span>
          <div className="h-[1px] flex-1" style={{ backgroundColor: `${accent}28` }} />
        </div>
      );
    }
    if (style === 'underline') {
      return (
        <h2
          className="font-bold uppercase tracking-[0.09em] pb-1.5 mb-2.5 border-b-2"
          style={{ color: accent, borderColor: accent, fontSize: fs(11.4) }}
        >
          {title}
        </h2>
      );
    }
    if (style === 'mono') {
      return (
        <h2
          className="font-bold uppercase tracking-[0.11em] pb-1 mb-2.5 border-b-[1.5px] border-neutral-950 text-neutral-950"
          style={{ fontSize: fs(11.6) }}
        >
          {title}
        </h2>
      );
    }
    return (
      <h2
        className="font-bold uppercase tracking-[0.11em] pb-1.5 mb-2.5 border-b border-neutral-200"
        style={{ color: accent, fontSize: fs(11.4) }}
      >
        {title}
      </h2>
    );
  };

  const baseOrder = customization?.sectionOrder?.length
    ? customization.sectionOrder
    : [...DEFAULT_CV_SECTION_ORDER];
  const isDefaultOrder = baseOrder.join(',') === DEFAULT_CV_SECTION_ORDER.join(',');

  const renderOrderedSections = (opts: {
    order: string[];
    titleStyle: TitleStyle;
    eduMode: 'editorial' | 'institutional' | 'mono' | 'list' | 'timeline';
    skillsMode?: 'rows' | 'matrix' | 'chips';
    expVariant?: ExpVariant;
    projectsGrid?: boolean;
    twoColPersonal?: boolean;
    modularCard?: boolean;
    leftRail?: boolean;
    refCards?: boolean;
    excludeKeys?: string[];
  }) => {
    const excluded = new Set(opts.excludeKeys ?? []);

    const wrap = (key: string, title: string, content: React.ReactNode) => {
      if (opts.leftRail) {
        return (
          <section
            key={key}
            className="grid grid-cols-[155px_1fr] gap-6 pt-3.5 border-t border-neutral-200 items-start"
          >
            <h2
              className="font-bold uppercase tracking-[0.1em] pt-0.5 leading-snug"
              style={{ color: accent, fontSize: fs(10.5) }}
            >
              {title}
            </h2>
            <div>{content}</div>
          </section>
        );
      }
      if (opts.modularCard) {
        return (
          <section
            key={key}
            className="p-4 rounded-xl border bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            style={{ borderColor: '#e2e8f0', borderTop: `2.5px solid ${accent}` }}
          >
            <SectionHeading title={title} style={opts.titleStyle} />
            {content}
          </section>
        );
      }
      return (
        <section key={key}>
          <SectionHeading title={title} style={opts.titleStyle} />
          {content}
        </section>
      );
    };

    return opts.order.map((key) => {
      if (excluded.has(key) || !isShown(key)) return null;

      if (key === 'objective' && hasText(data.careerObjective)) {
        return wrap(
          'objective',
          L.careerObjective,
          <p className="leading-[1.58] text-neutral-700 text-justify" style={{ fontSize: fs(11.4) }}>
            {data.careerObjective}
          </p>
        );
      }
      if (key === 'education' && education.length > 0) {
        return wrap(
          'education',
          L.education,
          opts.eduMode === 'list' || opts.eduMode === 'timeline'
            ? renderEducationList(opts.eduMode === 'timeline')
            : renderEducationTable(opts.eduMode)
        );
      }
      if (key === 'experience' && experience.length > 0) {
        return wrap('experience', L.experience, renderExperience(opts.expVariant ?? 'standard'));
      }
      if (key === 'skills' && hasSkills) {
        return wrap('skills', L.skills, renderSkills(opts.skillsMode));
      }
      if (key === 'projects' && projects.length > 0) {
        return wrap('projects', L.projects, renderProjects(opts.projectsGrid));
      }
      if (key === 'trainings' && !isOnePage && trainings.length > 0) {
        return wrap('trainings', L.trainings, renderTrainings());
      }
      if (key === 'custom' && customSections.length > 0) {
        return (
          <React.Fragment key="custom">
            {customSections.map((cs) => {
              const lines = splitLines(cs.content);
              return wrap(
                cs.id,
                cs.title || (language === 'bn' ? 'অতিরিক্ত তথ্য' : 'Additional Details'),
                lines.length > 1 ? (
                  <ul
                    className="list-disc pl-4 space-y-1 leading-[1.52] text-neutral-700"
                    style={{ fontSize: fs(11.3) }}
                  >
                    {lines.map((ln, idx) => (
                      <li key={idx}>{ln}</li>
                    ))}
                  </ul>
                ) : (
                  <p
                    className="leading-[1.55] text-neutral-700 whitespace-pre-line"
                    style={{ fontSize: fs(11.3) }}
                  >
                    {cs.content}
                  </p>
                )
              );
            })}
          </React.Fragment>
        );
      }
      if (key === 'personal' && personalRows.length > 0) {
        return wrap('personal', L.personalInfo, renderPersonalInfo(opts.twoColPersonal));
      }
      if (key === 'references' && !isOnePage && references.length > 0) {
        return wrap('references', L.references, renderReferences(opts.refCards));
      }
      if (key === 'declaration' && !isOnePage && hasDeclaration) {
        return wrap('declaration', L.declaration, renderDeclaration());
      }
      return null;
    });
  };

  // Helper for sidebar skill/contact blocks
  const renderSidebarSkillsDark = (goldColor = '#e6c989') => {
    if (!isShown('skills') || !hasSkills) return null;
    return (
      <div data-pdf-block="true" className="space-y-3 text-white/90" style={{ fontSize: fs(10.6) }}>
        <h2
          className="font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/20"
          style={{ color: goldColor, fontSize: fs(9.8) }}
        >
          {L.skills}
        </h2>
        {[
          { label: L.technicalSkills, val: data.technicalSkills },
          { label: L.softwareTools, val: data.softwareTools },
          { label: L.languages, val: data.languages },
        ]
          .filter((item) => hasText(item.val))
          .map((item) => {
            const chips = item.val.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
            return (
              <div key={item.label}>
                <div className="font-semibold text-white mb-1" style={{ fontSize: fs(10.2) }}>
                  {item.label}
                </div>
                <div className="flex flex-wrap gap-1">
                  {chips.map((c, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-white/10 border border-white/15 text-white/90"
                      style={{ fontSize: fs(9.8) }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
      </div>
    );
  };

  // =========================================================================
  // 1. ROYAL NAVY LEFT SIDEBAR (two-col-sidebar-navy)
  // =========================================================================
  if (templateId === 'two-col-sidebar-navy') {
    const gold = '#e6c989';
    return (
      <div className={`a4-sheet grid grid-cols-[258px_1fr] bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <aside
          className="p-7 text-white flex flex-col gap-5 border-r-[3px]"
          style={{ backgroundColor: accent, borderColor: '#c9a14a', minHeight: '1123px' }}
        >
          {showPhoto ? (
            <div className="flex justify-center pt-1">{renderPhoto('#d6b16a', true)}</div>
          ) : (
            <div className="flex justify-center pt-1">
              <MonogramSeal name={displayName} color={gold} size={58} />
            </div>
          )}

          <div className="pb-4 border-b border-white/20 text-center">
            <h1
              className="font-bold leading-snug text-white"
              style={{ fontSize: fs(21), fontFamily: useSerif ? DISPLAY_SERIF : undefined }}
            >
              {displayName}
            </h1>
            {hasText(data.headline) && (
              <p className="mt-1.5 leading-relaxed font-medium" style={{ color: gold, fontSize: fs(10.8) }}>
                {data.headline}
              </p>
            )}
          </div>

          {contactItems.length > 0 && (
            <div data-pdf-block="true" className="space-y-2 text-white/90" style={{ fontSize: fs(10.5) }}>
              <h2
                className="font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15"
                style={{ color: gold, fontSize: fs(9.8) }}
              >
                {language === 'bn' ? 'যোগাযোগ' : 'Contact'}
              </h2>
              {contactItems.map((c) => (
                <div key={c.label} className="flex items-start gap-2">
                  <div className="mt-0.5">{renderContactIcon(c.kind, gold, 11)}</div>
                  <div className="break-words leading-snug">{c.value}</div>
                </div>
              ))}
            </div>
          )}

          {renderSidebarSkillsDark(gold)}

          {isShown('personal') && personalRows.length > 0 && (
            <div data-pdf-block="true" className="space-y-1.5 text-white/90" style={{ fontSize: fs(10.3) }}>
              <h2
                className="font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15"
                style={{ color: gold, fontSize: fs(9.8) }}
              >
                {L.personalInfo}
              </h2>
              {personalRows.map(([k, v]) => (
                <div key={k} className="leading-snug">
                  <span className="text-white/60">{k}: </span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          )}
        </aside>

        <main className={`p-8 ${sectionGapClass}`}>
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'gold-rule',
            eduMode: 'list',
            expVariant: 'accent-bar',
            excludeKeys: ['skills', 'personal'],
          })}
        </main>
      </div>
    );
  }

  // =========================================================================
  // 2. SAGE RIGHT SIDEBAR (emerald-sidebar-split)
  // =========================================================================
  if (templateId === 'emerald-sidebar-split') {
    return (
      <div className={`a4-sheet grid grid-cols-[1fr_252px] bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <main className={`p-8 ${sectionGapClass}`}>
          <header className="pl-4 border-l-4 pb-1" style={{ borderColor: accent }}>
            <div className="uppercase tracking-[0.16em] font-bold mb-1" style={{ color: accent, fontSize: fs(9.5) }}>
              {L.curriculumVitae}
            </div>
            <h1 className="font-bold tracking-tight leading-tight text-neutral-950" style={{ fontSize: fs(26.5) }}>
              {displayName}
            </h1>
            {hasText(data.headline) && (
              <p className="font-medium mt-1" style={{ color: accent, fontSize: fs(11.8) }}>
                {data.headline}
              </p>
            )}
          </header>

          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'accent-pill-bar',
            eduMode: 'list',
            expVariant: 'accent-bar',
            excludeKeys: ['skills', 'personal'],
          })}
        </main>

        <aside
          className="p-6 flex flex-col gap-5 border-l"
          style={{ backgroundColor: secondary, borderColor: `${accent}28`, minHeight: '1123px' }}
        >
          {showPhoto && <div className="flex justify-center pt-1">{renderPhoto(`${accent}60`, true)}</div>}

          {contactItems.length > 0 && (
            <div data-pdf-block="true" className="space-y-2 text-neutral-800" style={{ fontSize: fs(10.5) }}>
              <h2
                className="font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: accent, borderColor: `${accent}35`, fontSize: fs(10) }}
              >
                {language === 'bn' ? 'যোগাযোগ' : 'Contact'}
              </h2>
              {contactItems.map((c) => (
                <div key={c.label} className="flex items-start gap-2">
                  <div className="mt-0.5">{renderContactIcon(c.kind, accent, 11)}</div>
                  <div className="break-words text-neutral-900 leading-snug">{c.value}</div>
                </div>
              ))}
            </div>
          )}

          {isShown('skills') && hasSkills && (
            <div data-pdf-block="true" className="space-y-2.5 text-neutral-800" style={{ fontSize: fs(10.5) }}>
              <h2
                className="font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: accent, borderColor: `${accent}35`, fontSize: fs(10) }}
              >
                {L.skills}
              </h2>
              {[
                { label: L.technicalSkills, val: data.technicalSkills },
                { label: L.softwareTools, val: data.softwareTools },
                { label: L.languages, val: data.languages },
              ]
                .filter((item) => hasText(item.val))
                .map((item) => (
                  <div key={item.label}>
                    <div className="font-bold text-neutral-900 mb-1">{item.label}</div>
                    <div className="flex flex-wrap gap-1">
                      {item.val
                        .split(/[,;]+/)
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((chip, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-white border rounded text-neutral-800"
                            style={{ borderColor: `${accent}28`, fontSize: fs(9.8) }}
                          >
                            {chip}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {isShown('personal') && personalRows.length > 0 && (
            <div data-pdf-block="true" className="space-y-1.5 text-neutral-800" style={{ fontSize: fs(10.3) }}>
              <h2
                className="font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: accent, borderColor: `${accent}35`, fontSize: fs(10) }}
              >
                {L.personalInfo}
              </h2>
              {personalRows.map(([k, v]) => (
                <div key={k} className="leading-snug">
                  <span className="font-semibold text-neutral-600">{k}: </span>
                  <span className="text-neutral-950">{v}</span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    );
  }

  // =========================================================================
  // 3. CHARCOAL & GOLD PRESTIGE (charcoal-gold-luxe)
  // =========================================================================
  if (templateId === 'charcoal-gold-luxe') {
    const gold = '#d4af65';
    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <header
          className="px-11 py-8 text-white relative"
          style={{
            backgroundColor: accent,
            borderBottom: `3.5px solid ${gold}`,
            backgroundImage: `linear-gradient(135deg, ${accent} 0%, #272930 100%)`,
          }}
        >
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="uppercase tracking-[0.24em] mb-1.5 font-semibold" style={{ color: gold, fontSize: fs(9.8) }}>
                {L.curriculumVitae}
              </div>
              <h1
                className="font-bold leading-tight text-white"
                style={{ fontSize: fs(30), fontFamily: DISPLAY_SERIF }}
              >
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="text-white/85 mt-1.5" style={{ fontSize: fs(12) }}>
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/15">
                  {renderContactPills('dark', gold)}
                </div>
              )}
            </div>
            {renderPhoto(gold, true)}
          </div>
        </header>

        <div className={`px-11 py-7 ${sectionGapClass}`}>
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'gold-rule',
            eduMode: 'editorial',
            expVariant: 'accent-bar',
            twoColPersonal: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. DEEP FOREST BANNER & MEDICAL CLINICAL BANNER
  // =========================================================================
  if (templateId === 'bold-header-accent' || templateId === 'medical-doctor-cv') {
    const isMedical = templateId === 'medical-doctor-cv';
    const trimColor = isMedical ? '#67e8f9' : '#c9a14a';
    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <header
          className="px-10 py-7 text-white flex items-center justify-between gap-6"
          style={{
            backgroundColor: accent,
            borderBottom: `4px solid ${trimColor}`,
          }}
        >
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 uppercase tracking-[0.18em] font-semibold mb-1.5" style={{ color: trimColor, fontSize: fs(9.5) }}>
              {isMedical ? <Stethoscope size={12} aria-hidden="true" /> : <Building2 size={12} aria-hidden="true" />}
              <span>{L.curriculumVitae}</span>
            </div>
            <h1 className="font-bold tracking-tight leading-tight" style={{ fontSize: fs(27) }}>
              {displayName}
            </h1>
            {hasText(data.headline) && (
              <p className="text-white/90 mt-1 font-medium" style={{ fontSize: fs(12) }}>
                {data.headline}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="mt-3.5">{renderContactPills('dark', trimColor)}</div>
            )}
          </div>
          {renderPhoto('#ffffff', true)}
        </header>

        <div className={`px-10 py-7 ${sectionGapClass}`}>
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: isMedical ? 'accent-pill-bar' : 'double',
            eduMode: 'editorial',
            expVariant: isMedical ? 'card' : 'accent-bar',
            twoColPersonal: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. EXECUTIVE CRIMSON SPLIT HEADER (split-banner-crimson)
  // =========================================================================
  if (templateId === 'split-banner-crimson') {
    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <header className="grid grid-cols-[1fr_265px] border-b-2" style={{ borderColor: accent }}>
          <div className="px-10 py-8 flex flex-col justify-center">
            <div className="uppercase tracking-[0.2em] font-bold mb-1.5" style={{ color: accent, fontSize: fs(9.8) }}>
              {L.curriculumVitae}
            </div>
            <h1 className="font-bold text-neutral-950 leading-tight" style={{ fontSize: fs(28), fontFamily: DISPLAY_SERIF }}>
              {displayName}
            </h1>
            {hasText(data.headline) && (
              <p className="text-neutral-600 mt-1.5 font-medium" style={{ fontSize: fs(12) }}>
                {data.headline}
              </p>
            )}
          </div>
          <div
            className="px-6 py-6 flex flex-col justify-center gap-3 border-l"
            style={{ backgroundColor: secondary, borderColor: `${accent}25` }}
          >
            {showPhoto && <div className="flex justify-center">{renderPhoto(accent, true)}</div>}
            <div className="space-y-1.5 text-neutral-800" style={{ fontSize: fs(10.3) }}>
              {contactItems.map((c) => (
                <div key={c.label} className="flex items-start gap-2 leading-snug break-words">
                  <div className="mt-0.5">{renderContactIcon(c.kind, accent, 11)}</div>
                  <span>{c.value}</span>
                </div>
              ))}
            </div>
          </div>
        </header>

        <div className={`px-10 py-7 ${sectionGapClass}`}>
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'underline',
            eduMode: 'editorial',
            expVariant: 'accent-bar',
            twoColPersonal: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 6. SWISS EDITORIAL SPLIT (modern-minimalist) — Left Section Rail
  // =========================================================================
  if (templateId === 'modern-minimalist') {
    return (
      <div
        className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}
        style={{ padding: `${pagePadY}px ${pagePadX}px` }}
      >
        <header className="flex items-start justify-between gap-6 pb-5">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {!showPhoto && <MonogramSeal name={displayName} color={accent} size={48} />}
            <div className="min-w-0">
              <h1 className="font-bold tracking-tight text-neutral-950 leading-tight" style={{ fontSize: fs(27) }}>
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="text-neutral-600 mt-1" style={{ fontSize: fs(12) }}>
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="mt-2.5">{renderContactPills('plain', accent)}</div>
              )}
            </div>
          </div>
          {renderPhoto('#d4d4d8')}
        </header>

        <div className="space-y-4">
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'left-rail',
            eduMode: 'list',
            twoColPersonal: true,
            leftRail: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 7. CHRONOLOGICAL TIMELINE (timeline-career)
  // =========================================================================
  if (templateId === 'timeline-career') {
    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <header
          className="px-10 py-7 border-b"
          style={{ backgroundColor: secondary, borderColor: `${accent}25`, borderTop: `6px solid ${accent}` }}
        >
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="uppercase tracking-[0.18em] font-bold mb-1" style={{ color: accent, fontSize: fs(9.5) }}>
                {L.curriculumVitae}
              </div>
              <h1 className="font-bold tracking-tight leading-tight text-neutral-950" style={{ fontSize: fs(27) }}>
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="mt-1 font-semibold" style={{ color: accent, fontSize: fs(12) }}>
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="mt-3">{renderContactPills('outline', accent)}</div>
              )}
            </div>
            {renderPhoto(accent, true)}
          </div>
        </header>

        <div className={`px-10 py-6 ${sectionGapClass}`}>
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'pill-tag',
            eduMode: 'timeline',
            skillsMode: 'chips',
            expVariant: 'timeline',
            twoColPersonal: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 8. ARCHITECTURAL GRID (structured-grid)
  // =========================================================================
  if (templateId === 'structured-grid') {
    return (
      <div
        className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}
        style={{ padding: `${pagePadY}px ${pagePadX}px` }}
      >
        <header className="border-2 border-neutral-900 mb-5">
          <div className="grid grid-cols-[1fr_auto] items-stretch">
            <div className="p-5 border-r-2 border-neutral-900 flex flex-col justify-center">
              <div className="uppercase tracking-[0.2em] font-bold text-neutral-500 mb-1" style={{ fontSize: fs(9.2) }}>
                {L.curriculumVitae}
              </div>
              <h1 className="font-bold text-neutral-950 tracking-tight leading-tight" style={{ fontSize: fs(26) }}>
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="text-neutral-700 mt-1 font-medium" style={{ fontSize: fs(11.8) }}>
                  {data.headline}
                </p>
              )}
            </div>
            {showPhoto && (
              <div className="p-3 bg-neutral-50 flex items-center justify-center">
                {renderPhoto('#18181b')}
              </div>
            )}
          </div>
          {contactItems.length > 0 && (
            <div
              className="grid grid-cols-2 border-t-2 border-neutral-900 bg-neutral-50 divide-x divide-neutral-300"
              style={{ fontSize: fs(10.4) }}
            >
              {contactItems.map((c, idx) => (
                <div
                  key={c.label}
                  className={`px-4 py-2 flex items-center gap-2 ${
                    idx >= 2 ? 'border-t border-neutral-300' : ''
                  }`}
                >
                  {renderContactIcon(c.kind, accent, 11)}
                  <span className="font-bold text-neutral-800">{c.label}:</span>
                  <span className="text-neutral-700 truncate">{c.value}</span>
                </div>
              ))}
            </div>
          )}
        </header>

        <div className={sectionGapClass}>
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'mono',
            eduMode: 'institutional',
            skillsMode: 'matrix',
            twoColPersonal: true,
            refCards: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 9. SOFTWARE & TECH MODERN (tech-startup) & ENGINEERING (engineering-buet-pro)
  // =========================================================================
  if (templateId === 'tech-startup' || templateId === 'engineering-buet-pro') {
    const isTech = templateId === 'tech-startup';
    const techOrder = isDefaultOrder
      ? [
          'objective',
          'skills',
          'experience',
          'projects',
          'education',
          'trainings',
          'custom',
          'personal',
          'references',
          'declaration',
        ]
      : baseOrder;

    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <header
          className="px-10 py-6 border-b"
          style={{
            backgroundColor: secondary,
            borderColor: `${accent}25`,
            borderTop: `6px solid ${accent}`,
          }}
        >
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-bold uppercase tracking-[0.14em] text-white mb-2"
                style={{ backgroundColor: accent, fontSize: fs(9.2) }}
              >
                <Code2 size={11} aria-hidden="true" />
                <span>{isTech ? (language === 'bn' ? 'প্রযুক্তি প্রোফাইল' : 'Tech Profile') : (language === 'bn' ? 'ইঞ্জিনিয়ারিং প্রোফাইল' : 'Engineering Profile')}</span>
              </div>
              <h1 className="font-bold tracking-tight leading-tight text-neutral-950" style={{ fontSize: fs(27) }}>
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="font-semibold mt-1" style={{ color: accent, fontSize: fs(12) }}>
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="mt-3">{renderContactPills('outline', accent)}</div>
              )}
            </div>
            {renderPhoto(accent, true)}
          </div>
        </header>

        <div className={`px-10 py-6 ${sectionGapClass}`}>
          {renderOrderedSections({
            order: techOrder,
            titleStyle: 'accent-pill-bar',
            eduMode: 'editorial',
            skillsMode: 'chips',
            expVariant: 'accent-bar',
            projectsGrid: true,
            twoColPersonal: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 10. WARM TERRACOTTA EDITORIAL (creative-editorial)
  // =========================================================================
  if (templateId === 'creative-editorial') {
    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <header
          className="px-10 py-7 border-b-2"
          style={{ backgroundColor: secondary, borderColor: accent }}
        >
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="uppercase tracking-[0.22em] font-bold mb-1" style={{ color: accent, fontSize: fs(9.5) }}>
                {L.curriculumVitae}
              </div>
              <h1
                className="font-bold tracking-tight leading-none text-neutral-950"
                style={{ fontSize: fs(32), fontFamily: DISPLAY_SERIF }}
              >
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="mt-2 font-medium italic" style={{ color: accent, fontSize: fs(12.5) }}>
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="mt-3.5">{renderContactPills('outline', accent)}</div>
              )}
            </div>
            {renderPhoto(accent, true)}
          </div>
        </header>

        <div className="grid grid-cols-[1fr_235px] gap-7 px-10 py-7">
          <main className={sectionGapClass}>
            {renderOrderedSections({
              order: baseOrder,
              titleStyle: 'editorial-kicker',
              eduMode: 'list',
              expVariant: 'accent-bar',
              excludeKeys: ['skills', 'personal', 'trainings'],
            })}
          </main>

          <aside className="space-y-5 border-l pl-6" style={{ borderColor: `${accent}25` }}>
            {isShown('skills') && hasSkills && (
              <section data-pdf-block="true">
                <SectionHeading title={L.skills} style="editorial-kicker" />
                {renderSkills('chips')}
              </section>
            )}
            {isShown('trainings') && !isOnePage && trainings.length > 0 && (
              <section data-pdf-block="true">
                <SectionHeading title={L.trainings} style="editorial-kicker" />
                {renderTrainings()}
              </section>
            )}
            {isShown('personal') && personalRows.length > 0 && (
              <section data-pdf-block="true">
                <SectionHeading title={L.personalInfo} style="editorial-kicker" />
                <div className="space-y-1.5" style={{ fontSize: fs(10.4) }}>
                  {personalRows.map(([k, v]) => (
                    <div key={k} className="leading-snug">
                      <div className="font-semibold text-neutral-500" style={{ fontSize: fs(9.5) }}>{k}</div>
                      <div className="text-neutral-900 font-medium">{v}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 11. CLEAN MODULAR CARDS (modern-slate-cards)
  // =========================================================================
  if (templateId === 'modern-slate-cards') {
    return (
      <div
        className={`a4-sheet ${useSerif ? 'a4-sheet-serif' : ''}`}
        style={{ backgroundColor: '#f8fafc', padding: `${pagePadY}px ${pagePadX}px` }}
      >
        <header
          className="p-5 rounded-xl bg-white border mb-4 flex items-center justify-between gap-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
          style={{ borderColor: '#e2e8f0', borderLeft: `5px solid ${accent}` }}
        >
          <div className="flex-1 min-w-0">
            <h1 className="font-bold tracking-tight text-neutral-950 leading-tight" style={{ fontSize: fs(26) }}>
              {displayName}
            </h1>
            {hasText(data.headline) && (
              <p className="font-semibold mt-1" style={{ color: accent, fontSize: fs(11.8) }}>
                {data.headline}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="mt-3">{renderContactPills('light', accent)}</div>
            )}
          </div>
          {renderPhoto(`${accent}40`, true)}
        </header>

        <div className="space-y-3.5">
          {renderOrderedSections({
            order: baseOrder,
            titleStyle: 'accent-pill-bar',
            eduMode: 'editorial',
            skillsMode: 'chips',
            expVariant: 'accent-bar',
            projectsGrid: true,
            twoColPersonal: true,
            modularCard: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 12. CORPORATE EXECUTIVE (corporate-executive) & NGO & RMG
  // =========================================================================
  if (
    templateId === 'corporate-executive' ||
    templateId === 'ngo-development' ||
    templateId === 'garments-merchandiser'
  ) {
    const isExec = templateId === 'corporate-executive';
    const isNGO = templateId === 'ngo-development';
    const isRMG = templateId === 'garments-merchandiser';

    return (
      <div className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}>
        <div className="h-2.5 w-full" style={{ backgroundColor: accent }} />
        <div style={{ padding: `${pagePadY - 6}px ${pagePadX}px ${pagePadY}px` }}>
          <header
            className="pb-5 mb-5 border-b-2 flex items-start justify-between gap-6"
            style={{ borderColor: accent }}
          >
            <div className="flex-1 min-w-0">
              <div
                className="inline-flex items-center gap-1.5 uppercase tracking-[0.18em] font-bold mb-1.5"
                style={{ color: accent, fontSize: fs(9.5) }}
              >
                <Briefcase size={11} aria-hidden="true" />
                <span>
                  {isExec
                    ? language === 'bn'
                      ? 'এক্সিকিউটিভ প্রোফাইল'
                      : 'Executive Dossier'
                    : isNGO
                    ? language === 'bn'
                      ? 'উন্নয়ন ও এনজিও প্রোফাইল'
                      : 'Development & Impact Profile'
                    : language === 'bn'
                    ? 'অপারেশনস ও মার্চেন্ডাইজিং'
                    : 'Operations & Merchandising'}
                </span>
              </div>
              <h1
                className="font-bold leading-tight text-neutral-950"
                style={{
                  fontSize: fs(isExec ? 29 : 26.5),
                  fontFamily: isExec ? DISPLAY_SERIF : undefined,
                }}
              >
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p
                  className={`mt-1 ${isExec ? 'italic text-neutral-700' : 'font-semibold'}`}
                  style={{ color: isExec ? undefined : accent, fontSize: fs(12) }}
                >
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="mt-3">{renderContactPills('light', accent)}</div>
              )}
            </div>
            {renderPhoto(accent, true)}
          </header>

          {/* Highlighted Executive / Impact Summary Callout */}
          {isShown('objective') && hasText(data.careerObjective) && (
            <section
              className="mb-5 p-3.5 rounded-r-md border-l-4"
              style={{ backgroundColor: secondary, borderColor: accent }}
            >
              <div
                className="font-bold uppercase tracking-[0.12em] mb-1"
                style={{ color: accent, fontSize: fs(10) }}
              >
                {L.careerObjective}
              </div>
              <p className="leading-[1.56] text-neutral-800 text-justify" style={{ fontSize: fs(11.3) }}>
                {data.careerObjective}
              </p>
            </section>
          )}

          <div className={sectionGapClass}>
            {renderOrderedSections({
              order: baseOrder,
              titleStyle: isExec ? 'gold-rule' : isNGO ? 'accent-pill-bar' : 'underline',
              eduMode: isRMG ? 'institutional' : 'editorial',
              skillsMode: isRMG ? 'matrix' : isNGO ? 'matrix' : 'rows',
              expVariant: 'accent-bar',
              twoColPersonal: true,
              excludeKeys: ['objective'],
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 13. LEGAL & ACADEMIC DOSSIER (legal-advocate-cv, academic-university)
  // =========================================================================
  if (templateId === 'legal-advocate-cv' || templateId === 'academic-university') {
    const isLegal = templateId === 'legal-advocate-cv';
    const academicOrder = isDefaultOrder
      ? [
          'objective',
          'education',
          'experience',
          'projects',
          'trainings',
          'skills',
          'custom',
          'personal',
          'references',
          'declaration',
        ]
      : baseOrder;

    return (
      <div
        className={`a4-sheet ${useSerif ? 'a4-sheet-serif' : ''}`}
        style={{
          backgroundColor: meta.paperTint,
          padding: `${pagePadY}px ${pagePadX}px`,
        }}
      >
        <header className="pb-5 mb-5 border-b-2" style={{ borderColor: accent }}>
          <div className={`flex items-center ${showPhoto ? 'justify-between gap-6' : 'justify-center text-center'}`}>
            <div className={showPhoto ? 'flex-1' : 'max-w-xl'}>
              <div
                className="inline-flex items-center gap-1.5 uppercase tracking-[0.2em] font-semibold mb-1.5"
                style={{ color: accent, fontSize: fs(9.5) }}
              >
                {isLegal ? <Scale size={12} aria-hidden="true" /> : <GraduationCap size={12} aria-hidden="true" />}
                <span>{L.curriculumVitae}</span>
              </div>
              <h1
                className="font-bold leading-tight"
                style={{ color: accent, fontSize: fs(29), fontFamily: DISPLAY_SERIF }}
              >
                {displayName}
              </h1>
              {hasText(data.headline) && (
                <p className="text-neutral-600 mt-1 italic" style={{ fontSize: fs(12) }}>
                  {data.headline}
                </p>
              )}
              {contactItems.length > 0 && (
                <div
                  className={`mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-neutral-700 ${
                    showPhoto ? '' : 'justify-center'
                  }`}
                  style={{ fontSize: fs(10.6) }}
                >
                  {contactItems.map((c) => (
                    <span key={c.label} className="inline-flex items-center gap-1.5">
                      {renderContactIcon(c.kind, accent, 11)}
                      <span>{c.value}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
            {renderPhoto(`${accent}60`, true)}
          </div>
        </header>

        <div className={sectionGapClass}>
          {renderOrderedSections({
            order: academicOrder,
            titleStyle: 'centered-serif',
            eduMode: 'list',
            expVariant: 'standard',
            refCards: true,
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 14. FORMAL, BANK/BCS, INK-SAVER & FRESHER COMPACT
  //     (bd-classic-formal, bank-govt-standard, monochrome-inksaver, compact-fresher)
  // =========================================================================
  const isBankGovt = templateId === 'bank-govt-standard';
  const isMono = templateId === 'monochrome-inksaver';
  const isCompact = templateId === 'compact-fresher';

  const formalOrder = isDefaultOrder
    ? [
        'objective',
        'education',
        'experience',
        'skills',
        'projects',
        'trainings',
        'custom',
        'personal',
        'references',
        'declaration',
      ]
    : baseOrder;

  const effectivePadY = isCompact && spacing === 'balanced' ? 26 : pagePadY;
  const effectivePadX = isCompact && spacing === 'balanced' ? 34 : pagePadX;

  return (
    <div
      className={`a4-sheet bg-white ${useSerif ? 'a4-sheet-serif' : ''}`}
      style={{
        padding: `${effectivePadY}px ${effectivePadX}px`,
        borderTop: isBankGovt ? `8px solid ${accent}` : isMono ? '4px solid #111111' : `5px solid ${accent}`,
      }}
    >
      {!isCompact && (
        <div className="text-center mb-4">
          <div
            className="font-bold tracking-[0.22em] uppercase inline-flex items-center gap-2 pb-1 border-b-2"
            style={{
              color: isMono ? '#111111' : accent,
              borderColor: isBankGovt ? '#c9a14a' : isMono ? '#111111' : accent,
              fontSize: fs(13),
            }}
          >
            {isBankGovt && <Award size={13} style={{ color: '#c9a14a' }} aria-hidden="true" />}
            <span>{L.curriculumVitae}</span>
          </div>
        </div>
      )}

      <header
        className={`flex items-start justify-between gap-6 ${
          isCompact ? 'pb-3.5 mb-4' : 'pb-4 mb-5'
        } ${isBankGovt ? 'p-4 rounded-md border' : 'border-b-2'}`}
        style={{
          backgroundColor: isBankGovt ? secondary : 'transparent',
          borderColor: isMono ? '#111111' : isBankGovt ? `${accent}30` : accent,
        }}
      >
        <div className="flex-1 min-w-0">
          <h1
            className="font-bold leading-tight"
            style={{
              color: isMono ? '#000000' : accent,
              fontSize: fs(isCompact ? 23.5 : 26),
            }}
          >
            {displayName}
          </h1>
          {hasText(data.headline) && (
            <p className="text-neutral-700 mt-1 font-medium" style={{ fontSize: fs(11.8) }}>
              {data.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <div className="mt-2.5">
              {renderContactPills(isMono ? 'plain' : isCompact ? 'light' : 'plain', isMono ? '#111111' : accent)}
            </div>
          )}
        </div>
        {renderPhoto(isMono ? '#111111' : `${accent}65`, true)}
      </header>

      <div className={isCompact && spacing === 'balanced' ? 'space-y-3.5' : sectionGapClass}>
        {renderOrderedSections({
          order: formalOrder,
          titleStyle: isBankGovt ? 'double' : isMono ? 'mono' : isCompact ? 'accent-pill-bar' : 'underline',
          eduMode: isMono ? 'mono' : isCompact ? 'editorial' : 'institutional',
          skillsMode: isCompact ? 'chips' : 'rows',
          expVariant: isCompact ? 'accent-bar' : 'standard',
          twoColPersonal: isCompact,
        })}
      </div>
    </div>
  );
});
