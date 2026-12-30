export function SalawasnaLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Continuous single-line tailor's silk ribbon / dress-form loop */}
      <path
        d="M15.5 5.5C18.8 4.2 22.8 6.1 21.8 9.8C20.9 13.1 14.2 14.5 12.2 18.2C10.1 22.1 11.3 29.8 15.6 30.2C19.6 30.5 24.4 23.9 25.1 18.6C25.7 14.1 21.4 12.2 17.5 13.8C13.6 15.4 11.4 20.5 11.8 25.8"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 5.5L13.8 13.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SpoolOutlineIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="4.5" width="16" height="3" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="6" y="20.5" width="16" height="3" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M9 7.5V20.5M19 7.5V20.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M9 11L19 9.5M9 14.75L19 13.25M9 18.5L19 17"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TailorStar({ className = 'w-2.5 h-2.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 0.5C8.5 4.8 11.2 7.5 15.5 8C11.2 8.5 8.5 11.2 8 15.5C7.5 11.2 4.8 8.5 0.5 8C4.8 7.5 7.5 4.8 8 0.5Z" />
    </svg>
  );
}
