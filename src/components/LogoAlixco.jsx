import logo from '../assets/Logo.jpeg'

const TAILLES = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-20 w-20',
}

const TONS = {
  forest: 'bg-forest',
  cream: 'bg-gradient-to-br from-cream to-[#efe8dc]',
  gold: 'bg-gold',
}

export default function LogoAlixco({
  size = 'md',
  tone = 'forest',
  onLight = false,
  className = '',
  alt = 'Logo Alixco Luxe',
}) {
  const fusionnerAvecLeFond = onLight || tone === 'cream'

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-gold/50 isolate ${
        onLight
          ? 'bg-transparent p-0 shadow-none'
          : `p-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.14)] ${TONS[tone] ?? TONS.forest}`
      } ${className}`}
    >
      <img
        src={logo}
        alt={alt}
        className={`${TAILLES[size] ?? TAILLES.md} rounded-full object-contain ${
          fusionnerAvecLeFond ? 'mix-blend-multiply' : 'ring-1 ring-forest/10'
        }`}
      />
    </span>
  )
}
