export default function Logo({ className = 'text-lg' }) {
  return (
    <span className={`flex items-center gap-2.5 font-bold whitespace-nowrap ${className}`}>
      <img src="/favicon.svg" alt="" className="size-8" />
      WorkForce Connect
    </span>
  )
}
