export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E8EF] bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Classic BioScope IQ Medical Crest & Optical Scope Emblem */}
          <svg
            width="38"
            height="38"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            {/* Outer Classic Seal Ring */}
            <circle cx="20" cy="20" r="18.5" fill="#0A2540" />
            <circle cx="20" cy="20" r="15.5" stroke="#0066B2" strokeWidth="1.25" />

            {/* Precision Optical Reticle */}
            <line x1="20" y1="6.5" x2="20" y2="10.5" stroke="#93C5FD" strokeWidth="1.25" strokeLinecap="round" />
            <line x1="20" y1="29.5" x2="20" y2="33.5" stroke="#93C5FD" strokeWidth="1.25" strokeLinecap="round" />
            <line x1="6.5" y1="20" x2="10.5" y2="20" stroke="#93C5FD" strokeWidth="1.25" strokeLinecap="round" />
            <line x1="29.5" y1="20" x2="33.5" y2="20" stroke="#93C5FD" strokeWidth="1.25" strokeLinecap="round" />

            {/* Classic Medical Cross + Diagnostic Pulse */}
            <path
              d="M18.2 12.5H21.8V18.2H27.5V21.8H21.8V27.5H18.2V21.8H12.5V18.2H18.2V12.5Z"
              fill="#FFFFFF"
            />
            <circle cx="20" cy="20" r="2.2" fill="#0066B2" />
          </svg>

          <div className="flex items-baseline gap-1.5">
            <h1 className="title-entry font-display text-2xl font-bold tracking-tight text-[#0A2540]">
              BioScope
            </h1>
            <span className="font-display text-xl font-semibold tracking-wide text-[#0066B2]">
              IQ
            </span>
          </div>
        </div>

        <span className="text-xs font-medium text-[#5A6772] tracking-wide uppercase">
          Clinical Evidence &amp; Biomarker Registry
        </span>
      </div>
    </header>
  );
}
