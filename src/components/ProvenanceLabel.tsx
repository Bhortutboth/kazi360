import {
  CheckCircle2,
  Cpu,
  FileCheck2,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  Clock,
  XCircle,
} from 'lucide-react';
import type { ProvenanceType, VerificationStatus } from '../types/kazi';

const PROVENANCE_CONFIG: Record<
  ProvenanceType,
  { label: string; textClass: string; Icon: typeof UserCheck; description: string }
> = {
  SELF_REPORTED: {
    label: 'SELF-REPORTED',
    textClass: 'text-slate-600',
    Icon: UserCheck,
    description: 'Declared by candidate; no external verification attached yet.',
  },
  AI_EXTRACTED: {
    label: 'AI-EXTRACTED',
    textClass: 'text-amber-700',
    Icon: Cpu,
    description: 'Structured from uploaded document via Gemini AI; awaiting verification.',
  },
  EVIDENCE_PROVIDED: {
    label: 'EVIDENCE PROVIDED',
    textClass: 'text-slate-800',
    Icon: FileCheck2,
    description: 'Supported by uploaded documentation, portfolio code, or work record.',
  },
  ASSESSMENT_VERIFIED: {
    label: 'ASSESSMENT VERIFIED',
    textClass: 'text-emerald-700',
    Icon: CheckCircle2,
    description: 'Validated through a scored KAZI360 practical skill assessment.',
  },
  EXTERNALLY_VERIFIED: {
    label: 'EXTERNALLY VERIFIED',
    textClass: 'text-emerald-800',
    Icon: ShieldCheck,
    description: 'Confirmed by an authorized reviewer or issuing institution.',
  },
};

export function ProvenanceLabel({
  provenance,
  showHint = false,
}: {
  provenance: ProvenanceType;
  showHint?: boolean;
}) {
  const cfg = PROVENANCE_CONFIG[provenance];
  const Icon = cfg.Icon;
  return (
    <span
      title={cfg.description}
      className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium tracking-tight whitespace-nowrap shrink-0 ${cfg.textClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
      {showHint && <span className="font-sans font-normal text-slate-500">· {cfg.description}</span>}
    </span>
  );
}

const VERIFICATION_CONFIG: Record<
  VerificationStatus,
  { label: string; textClass: string; Icon: typeof Clock }
> = {
  pending: { label: 'Pending Review', textClass: 'text-slate-600', Icon: Clock },
  evidence_provided: { label: 'Evidence Provided', textClass: 'text-slate-800', Icon: FileCheck2 },
  needs_review: { label: 'Needs Review', textClass: 'text-amber-700', Icon: AlertCircle },
  verified: { label: 'Verified', textClass: 'text-emerald-700', Icon: ShieldCheck },
  rejected: { label: 'Rejected', textClass: 'text-red-700', Icon: XCircle },
};

export function VerificationStatusLabel({ status }: { status: VerificationStatus }) {
  const cfg = VERIFICATION_CONFIG[status];
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${cfg.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
