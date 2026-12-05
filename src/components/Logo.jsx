export default function Logo({ size = 28 }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path className="logo-hemi" d="M14 6.5C8.8 6.5 5 10.6 5 16s3.8 9.5 9 9.5" />
        <path className="logo-hemi" d="M18 6.5c5.2 0 9 4.1 9 9.5s-3.8 9.5-9 9.5" />
        <path d="M8.6 12.2c1.6.4 2.4 1.6 2.2 3.2M23.4 19.8c-1.6-.4-2.4-1.6-2.2-3.2" opacity=".6" />
      </g>
      <path className="logo-spark" d="M16 9.5l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" />
    </svg>
  )
}
