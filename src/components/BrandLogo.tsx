import { ShieldCheck } from 'lucide-react';

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
}

export function BrandLogo({ dark = false, compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-sm shadow-indigo-500/30">
        <ShieldCheck className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <div
          className={`text-base font-bold tracking-tight ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          TrustStack
        </div>
        {!compact && (
          <div
            className={`text-[11px] font-medium tracking-wide ${
              dark ? 'text-indigo-300' : 'text-slate-500'
            }`}
          >
            by Securedapp
          </div>
        )}
      </div>
    </div>
  );
}
