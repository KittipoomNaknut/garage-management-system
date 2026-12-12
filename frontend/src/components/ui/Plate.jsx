// Thai licence plate: white plate, dark rim, registration on top and province below.
const SIZES = {
  sm: { box: 'px-2 pt-0.5 pb-0.5 min-w-[84px]',  num: 'text-sm',  prov: 'text-[9px]' },
  md: { box: 'px-3 pt-1 pb-0.5 min-w-[112px]',    num: 'text-lg',  prov: 'text-[10px]' },
  lg: { box: 'px-4 pt-1.5 pb-1 min-w-[168px]',    num: 'text-3xl', prov: 'text-xs' },
}

export default function Plate({ number, province, size = 'md', className = '' }) {
  const s = SIZES[size] || SIZES.md
  return (
    <span
      className={`inline-flex flex-col items-center rounded-[4px] bg-white text-gray-950
                  border-[1.5px] border-gray-900 shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_3px_#1B1B19] ${s.box} ${className}`}
      aria-label={`ทะเบียน ${number || '-'}${province ? ` ${province}` : ''}`}
    >
      <span className={`font-display font-bold leading-tight tracking-wide whitespace-nowrap ${s.num}`}>
        {number || '—'}
      </span>
      {province && (
        <span className={`leading-tight text-gray-700 whitespace-nowrap ${s.prov}`}>{province}</span>
      )}
    </span>
  )
}
