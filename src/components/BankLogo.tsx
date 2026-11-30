import { useState } from 'react';
import { BankId } from '../lib/bankRates';

interface BankLogoProps {
  bankId: BankId;
  height?: number;
  className?: string;
}

const BANK_LOGO_ASSETS: Record<
  BankId,
  { src: string; alt: string; fallbackLabel: string; fallbackColor: string }
> = {
  ocbc: {
    src: '/assets/aistudio/image_c4c441c9.png',
    alt: 'OCBC Bank',
    fallbackLabel: 'OCBC',
    fallbackColor: '#C8102E',
  },
  dbs: {
    src: '/assets/aistudio/image_34326721.png',
    alt: 'DBS Bank',
    fallbackLabel: 'DBS',
    fallbackColor: '#0F172A',
  },
  uob: {
    src: '/assets/aistudio/UOB_Logo_139bed79.svg',
    alt: 'UOB',
    fallbackLabel: 'UOB',
    fallbackColor: '#0038A8',
  },
};

export function BankLogo({ bankId, height = 22, className = '' }: BankLogoProps) {
  const [failed, setFailed] = useState(false);
  const asset = BANK_LOGO_ASSETS[bankId];

  if (failed) {
    return (
      <span
        className={`inline-flex items-center font-display font-bold tracking-tight shrink-0 ${className}`}
        style={{ color: asset.fallbackColor, fontSize: Math.max(12, Math.round(height * 0.75)) }}
      >
        {asset.fallbackLabel}
      </span>
    );
  }

  return (
    <img
      src={asset.src}
      alt={asset.alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ height: `${height}px` }}
      className={`w-auto object-contain shrink-0 select-none ${className}`}
    />
  );
}
