import Breadcrumbs from './Breadcrumbs'

export default function PageHeader({ title, description, breadcrumbs, children }) {
  return (
    <>
    {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-semibold">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
    </>
  )
}
