import Avatar from './Avatar'

export default function WorkerName({ name, sub }) {
  return (
    <span className="flex min-w-0 items-center gap-3 max-sm:min-w-40">
      <Avatar name={name} />
      <span className="min-w-0">
        <span className="block font-medium">{name}</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
    </span>
  )
}
