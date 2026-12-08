import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Check, Crop, Eye, EyeOff, Trash2, Upload } from 'lucide-react';
import { AppMode, DocCustomization, DocLanguage } from '../types/builder';
// Loaded only when a photo is actually opened in the editor (51 KB chunk),
// instead of shipping it in the initial bundle via PencilLogoMark's module.
const LazyPhotoEditorModal = lazy(() =>
  import('./PhotoEditorModal').then((m) => ({ default: m.PhotoEditorModal }))
);

export function PencilLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Crisp archival sheet */}
      <rect
        x="4"
        y="3"
        width="20"
        height="26"
        rx="2.5"
        fill="#FFFFFF"
        stroke="#1A1816"
        strokeWidth="1.75"
      />
      {/* Editorial folio lines */}
      <line x1="8.5" y1="10" x2="17.5" y2="10" stroke="#164E3F" strokeWidth="2" strokeLinecap="round" />
      <line x1="8.5" y1="15" x2="19.5" y2="15" stroke="#8C867C" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8.5" y1="19.5" x2="16.5" y2="19.5" stroke="#8C867C" strokeWidth="1.5" strokeLinecap="round" />
      {/* Precision forest ink accent corner */}
      <path
        d="M19.5 23.5L26.5 16.5C27.2 15.8 28.3 15.8 29 16.5C29.7 17.2 29.7 18.3 29 19L22 26L18.5 27L19.5 23.5Z"
        fill="#164E3F"
        stroke="#1A1816"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SketchUnderline({ className = 'w-12 h-0.5' }: { className?: string }) {
  return (
    <div
      className={`bg-[#164E3F]/75 rounded-full ${className}`}
      style={{ height: '2px', maxWidth: '56px' }}
      aria-hidden="true"
    />
  );
}

export function SketchDivider({ className = 'my-6' }: { className?: string }) {
  return (
    <hr
      className={`border-0 border-t border-[#e5e0d8] ${className}`}
      aria-hidden="true"
    />
  );
}

export function SketchCheckIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return <Check className={className} aria-hidden="true" />;
}

interface SketchStepTrailProps {
  steps: string[];
  currentStep: number;
  completedSteps: boolean[];
  onSelectStep: (idx: number) => void;
}

export function SketchStepTrail({
  steps,
  currentStep,
  completedSteps,
  onSelectStep,
}: SketchStepTrailProps) {
  return (
    <nav aria-label="Workbook steps" className="w-full overflow-x-auto no-scrollbar pb-1">
      <ol className="flex items-center gap-1.5 min-w-max">
        {steps.map((label, idx) => {
          const isCurrent = idx === currentStep;
          const isDone = completedSteps[idx];
          return (
            <React.Fragment key={label}>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                    isCurrent
                      ? 'bg-[#164e3f] text-white border-[#164e3f]'
                      : isDone
                      ? 'bg-[#eaf3f0] text-[#164e3f] border-[#164e3f]/25 hover:border-[#164e3f]'
                      : 'bg-white text-[#635e56] border-[#e5e0d8] hover:border-[#1a1816] hover:text-[#1a1816]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 ${
                      isCurrent
                        ? 'bg-white/20 text-white'
                        : isDone
                        ? 'bg-[#164e3f] text-white'
                        : 'bg-[#f0ece4] text-[#635e56]'
                    }`}
                  >
                    {isDone && !isCurrent ? <Check className="w-3 h-3" /> : idx + 1}
                  </span>
                  <span>{label}</span>
                </button>
              </li>
              {idx < steps.length - 1 && (
                <li aria-hidden="true" className="text-[#c9c2b6] text-xs shrink-0 select-none">
                  /
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

interface FieldWrapperProps {
  label: string;
  optionalText?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export function FieldWrapper({
  label,
  optionalText,
  hint,
  children,
  className = '',
}: FieldWrapperProps) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <span className="text-[13px] font-semibold text-[#1a1816]">{label}</span>
        {optionalText && (
          <span className="text-xs text-[#8c867c] font-normal">{optionalText}</span>
        )}
      </div>
      {children}
      {hint && <p className="mt-1.5 text-xs text-[#635e56] leading-relaxed">{hint}</p>}
    </label>
  );
}

interface PhotoUploaderProps {
  photo: string;
  showPhoto: boolean;
  language?: DocLanguage;
  mode?: AppMode;
  personName?: string;
  photoShape?: DocCustomization['photoShape'];
  onChangePhotoShape?: (shape: DocCustomization['photoShape']) => void;
  onPhotoChange: (dataUrl: string) => void;
  onToggleShow: () => void;
  onRemove: () => void;
  labels: {
    upload: string;
    replace: string;
    remove: string;
    visible: string;
    hidden: string;
    hideAction?: string;
    showAction?: string;
    editAction?: string;
  };
  helperText: string;
}

export function PhotoUploader({
  photo,
  showPhoto,
  language = 'en',
  mode = 'cv',
  personName,
  photoShape = 'rect',
  onChangePhotoShape,
  onPhotoChange,
  onToggleShow,
  onRemove,
  labels,
  helperText,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [editorSrc, setEditorSrc] = useState<string | null>(null);
  const [rawOriginalUrl, setRawOriginalUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (rawOriginalUrl && rawOriginalUrl.startsWith('blob:')) {
        URL.revokeObjectURL(rawOriginalUrl);
      }
    };
  }, [rawOriginalUrl]);

  const openFileInEditor = (file: File) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError(
        language === 'bn'
          ? 'অনুগ্রহ করে একটি JPG বা PNG ছবি বেছে নিন।'
          : 'Please choose a valid JPG or PNG image file.'
      );
      return;
    }
    if (rawOriginalUrl && rawOriginalUrl.startsWith('blob:')) {
      URL.revokeObjectURL(rawOriginalUrl);
    }
    const objUrl = URL.createObjectURL(file);
    setRawOriginalUrl(objUrl);
    setEditorSrc(objUrl);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    openFileInEditor(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleReEdit = () => {
    const src = rawOriginalUrl || photo;
    if (src) {
      setEditorSrc(src);
    }
  };

  const handleRemovePhoto = () => {
    if (rawOriginalUrl && rawOriginalUrl.startsWith('blob:')) {
      URL.revokeObjectURL(rawOriginalUrl);
    }
    setRawOriginalUrl(null);
    onRemove();
  };

  const thumbRadiusClass =
    photoShape === 'circle'
      ? 'rounded-full'
      : photoShape === 'rounded'
      ? 'rounded-xl'
      : 'rounded-lg';

  return (
    <>
      <div className="bg-white border border-[#e5e0d8] rounded-xl p-4">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div
            className={`w-20 h-24 shrink-0 overflow-hidden bg-[#f0ece4] border border-[#d6d0c6] flex items-center justify-center relative ${thumbRadiusClass}`}
            style={photoShape === 'circle' ? { width: '80px', height: '80px' } : undefined}
          >
            {photo ? (
              <img
                src={photo}
                alt="Uploaded portrait"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-top transition-opacity ${
                  showPhoto ? 'opacity-100' : 'opacity-35 grayscale'
                }`}
              />
            ) : (
              <svg viewBox="0 0 48 56" fill="none" className="w-9 h-11 text-[#9e978c]">
                <circle cx="24" cy="19" r="8.5" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M10 47C12.5 37.5 17.8 33.5 24 33.5C30.2 33.5 35.5 37.5 38 47"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1a1816] mb-0.5">
              {photo ? (showPhoto ? labels.visible : labels.hidden) : labels.upload}
            </p>
            <p className="text-xs text-[#635e56] mb-3 leading-relaxed">{helperText}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold bg-white text-[#1a1816] border border-[#d5cfc4] hover:border-[#1a1816] rounded-lg cursor-pointer whitespace-nowrap transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                {photo ? labels.replace : labels.upload}
              </button>

              {photo && (
                <>
                  <button
                    type="button"
                    onClick={handleReEdit}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold bg-white text-[#164e3f] border border-[#164e3f]/35 hover:border-[#164e3f] rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    {labels.editAction || (language === 'bn' ? 'ক্রপ / এডিট' : 'Crop & Edit')}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleShow}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap transition-colors ${
                      showPhoto
                        ? 'bg-[#eaf3f0] text-[#164e3f] border-[#164e3f]/25'
                        : 'bg-[#fdf6e7] text-[#8a5a10] border-[#b7791f]/30'
                    }`}
                  >
                    {showPhoto ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showPhoto
                      ? labels.hideAction || 'Hide on PDF'
                      : labels.showAction || 'Show on PDF'}
                  </button>

                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[38px] text-xs font-medium text-[#b42318] hover:bg-[#fef2f2] rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {labels.remove}
                  </button>
                </>
              )}
            </div>
            {error && <p className="mt-2 text-xs text-[#b42318]">{error}</p>}
          </div>
        </div>
      </div>

      {editorSrc && (
        <Suspense fallback={null}>
          <LazyPhotoEditorModal
          imageSrc={editorSrc}
          language={language}
          mode={mode}
          personName={personName}
          initialShape={photoShape}
          onCancel={() => setEditorSrc(null)}
          onReplaceFile={openFileInEditor}
          onApply={(croppedDataUrl, nextShape) => {
            onPhotoChange(croppedDataUrl);
            onChangePhotoShape?.(nextShape);
            setEditorSrc(null);
          }}
          />
        </Suspense>
      )}
    </>
  );
}
