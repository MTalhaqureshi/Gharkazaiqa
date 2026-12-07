export const BrandMark = ({ size = 34, className = '', variant = 'seal' }) => {
  if (variant === 'glyph') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M14.5 9.5C14.5 7.567 16.067 6 18 6C19.933 6 21.5 7.567 21.5 9.5"
          stroke="#F59E0B"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M9.5 14C9.5 11.515 11.515 9.5 14 9.5H22C24.485 9.5 26.5 11.515 26.5 14V15.5H9.5V14Z"
          fill="#C2410C"
        />
        <rect x="8.5" y="15.5" width="19" height="3" rx="1.2" fill="#15803D" />
        <rect x="9.5" y="19.5" width="17" height="4.5" rx="1" fill="#C2410C" fillOpacity="0.92" />
        <path
          d="M9.5 25H26.5V27.2C26.5 29.023 25.023 30.5 23.2 30.5H12.8C10.977 30.5 9.5 29.023 9.5 27.2V25Z"
          fill="#C2410C"
        />
        <path
          d="M12.5 9.5V29.5M23.5 9.5V29.5"
          stroke="#FFFBF5"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="10" fill="#C2410C" />
      <rect x="1.25" y="1.25" width="37.5" height="37.5" rx="8.75" stroke="#FFFBF5" strokeOpacity="0.22" />
      {/* Golden Haldi Handle Arch */}
      <path
        d="M15.8 11.5C15.8 9.29 17.59 7.5 19.8 7.5H20.2C22.41 7.5 24.2 9.29 24.2 11.5"
        stroke="#FDE68A"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Side Carrying Rails */}
      <path
        d="M12.5 14V29.5C12.5 30.33 13.17 31 14 31H26C26.83 31 27.5 30.33 27.5 29.5V14"
        stroke="#FFFBF5"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Top Dome */}
      <path
        d="M11 14.2C11 12.16 12.66 10.5 14.7 10.5H25.3C27.34 10.5 29 12.16 29 14.2V15.5H11V14.2Z"
        fill="#FFFFFF"
      />
      {/* Fresh Basil Hygiene Belly Band */}
      <rect x="10.2" y="16" width="19.6" height="2.8" rx="1.1" fill="#15803D" />
      {/* Lower Stacked Tiers */}
      <rect x="11.2" y="20" width="17.6" height="4" rx="1" fill="#FFFBF5" fillOpacity="0.95" />
      <path
        d="M11.2 25.1H28.8V26.9C28.8 28.45 27.55 29.7 26 29.7H14C12.45 29.7 11.2 28.45 11.2 26.9V25.1Z"
        fill="#FFFBF5"
        fillOpacity="0.9"
      />
    </svg>
  );
};

export const KitchenStamp = ({ size = 88, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <circle cx="60" cy="60" r="56" stroke="#15803D" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="3 3" />
    <circle cx="60" cy="60" r="48" stroke="#15803D" strokeOpacity="0.4" strokeWidth="1.1" />
    <circle cx="60" cy="60" r="32" stroke="#C2410C" strokeOpacity="0.38" strokeWidth="1" />
    <defs>
      <path id="stampTopArc" d="M 18,60 A 42,42 0 1,1 102,60" />
      <path id="stampBottomArc" d="M 102,60 A 42,42 0 1,1 18,60" />
    </defs>
    <text fill="#15803D" fillOpacity="0.82" fontSize="8.2" fontFamily="IBM Plex Mono, monospace" letterSpacing="2.2">
      <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
        GHAR KA ZAIQA · SUKKUR
      </textPath>
    </text>
    <text fill="#9A3412" fillOpacity="0.85" fontSize="7.4" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
      <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
        VERIFIED HOME KITCHEN
      </textPath>
    </text>
    <path d="M51 50C51 47.2 53.2 45 56 45H64C66.8 45 69 47.2 69 50V52H51V50Z" fill="#C2410C" fillOpacity="0.9" />
    <rect x="49.5" y="53" width="21" height="2.8" rx="1" fill="#15803D" />
    <rect x="51" y="57" width="18" height="4.8" rx="1" fill="#C2410C" fillOpacity="0.82" />
    <path d="M51 63H69V65.5C69 67.4 67.4 69 65.5 69H54.5C52.6 69 51 67.4 51 65.5V63Z" fill="#C2410C" fillOpacity="0.76" />
  </svg>
);

export default BrandMark;
