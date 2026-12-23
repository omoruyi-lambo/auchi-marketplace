export default function Logo({
  className = '',
  markClassName = 'h-10 w-10',
  showWordmark = true,
  wordmarkClassName = 'text-xl sm:text-2xl',
  variant = 'default',
}) {
  const light = variant === 'light'

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 48 48"
        className={`flex-shrink-0 ${markClassName}`}
        role="img"
        aria-label="Auchi Marketplace logo"
      >
        <defs>
          <linearGradient
            id="am-logo-bg"
            x1="4"
            y1="2"
            x2="44"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#3A68A6" />
            <stop offset="0.55" stopColor="#2B4C7E" />
            <stop offset="1" stopColor="#1B4B4F" />
          </linearGradient>
        </defs>

        {/* Badge */}
        <rect width="48" height="48" rx="14" fill="url(#am-logo-bg)" />

        {/* Bag handle */}
        <path
          d="M18 21.5V17a6 6 0 0 1 12 0v4.5"
          fill="none"
          stroke="#FAF8F3"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Bag body */}
        <rect x="10.5" y="19.5" width="27" height="21" rx="5" fill="#FAF8F3" />

        {/* Letter A */}
        <path d="M24 23.4L30.3 36h-2.9L24 28.7 20.6 36h-2.9L24 23.4Z" fill="#2B4C7E" />
        <path d="M22.3 31.6h3.4l.9 2.1h-5.2l.9-2.1Z" fill="#2B4C7E" />

        {/* Sparkle */}
        <path
          d="M38.6 6.6c.32 2.06.94 2.68 3 3-2.06.32-2.68.94-3 3-.32-2.06-.94-2.68-3-3 2.06-.32 2.68-.94 3-3Z"
          fill="#FAF8F3"
          fillOpacity="0.9"
        />
      </svg>

      {showWordmark && (
        <span
          className={`font-heading font-semibold leading-none tracking-tight ${wordmarkClassName} ${
            light ? 'text-white' : 'text-primary'
          }`}
        >
          Auchi{' '}
          <span className={light ? 'text-[#B8D0EF]' : 'text-accent'}>Marketplace</span>
        </span>
      )}
    </span>
  )
}
