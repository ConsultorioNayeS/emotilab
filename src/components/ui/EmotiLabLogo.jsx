export default function EmotiLabLogo({ size = 'md' }) {
  const boxSize = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-9 h-9 rounded-xl'
  const svgSize = size === 'lg' ? 'w-10 h-10' : 'w-6 h-6'

  return (
    <div
      className={`${boxSize} bg-mint border-2 border-ink shadow-[2px_2px_0px_#1A1A1A] flex items-center justify-center shrink-0`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgSize}
        aria-hidden="true"
      >
        {/* Borde superior del matraz */}
        <path
          d="M11.5 5.5H20.5"
          stroke="#1A1A1A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Cuerpo del matraz doodle */}
        <path
          d="M13.5 5.5V11.5L6.8 23.2C5.9 24.8 7.1 26.8 9 26.8H23C24.9 26.8 26.1 24.8 25.2 23.2L18.5 11.5V5.5"
          fill="#FDFBF7"
          stroke="#1A1A1A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Corazoncito coral dentro del laboratorio */}
        <path
          d="M16 22.8C16 22.8 12.1 20.2 12.1 17.8C12.1 16.5 13 15.7 14.1 15.7C14.9 15.7 15.6 16.2 16 16.8C16.4 16.2 17.1 15.7 17.9 15.7C19 15.7 19.9 16.5 19.9 17.8C19.9 20.2 16 22.8 16 22.8Z"
          fill="#FC8181"
          stroke="#1A1A1A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
