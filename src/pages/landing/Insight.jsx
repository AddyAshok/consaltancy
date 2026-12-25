import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { INSIGHTS } from '../../data/insights'
import InsightCover from './InsightCover'
import Site from './Site'

export default function Insight() {
  const { slug } = useParams()
  const article = INSIGHTS.find((a) => a.slug === slug)
  useEffect(() => {
    if (!article) return
    const previous = document.title
    document.title = `${article.title} | WorkForce Connect`
    return () => {
      document.title = previous
    }
  }, [article])
  if (!article) return <Navigate to="/#insights" replace />
  const next = INSIGHTS[(INSIGHTS.indexOf(article) + 1) % INSIGHTS.length]
  return (
    <Site>
      <article key={slug} className="rise mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <Link to="/#insights" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"><ArrowLeft size={18} aria-hidden />All insights</Link>
        <h1 className="mt-6 text-3xl leading-tight font-extrabold sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-lg text-muted">{article.summary} {article.minutes} minute read.</p>
        <InsightCover kind={article.cover} className="my-10 h-56 rounded-3xl sm:h-72" />
        <div className="space-y-6 text-lg leading-relaxed">
          {article.body.map((part) => typeof part === 'string' ? <p key={part}>{part}</p> : (
            <section key={part.heading}>
              <h2 className="mb-3 pt-2 text-2xl font-bold">{part.heading}</h2>
              <ul className="list-disc space-y-2 pl-6 marker:text-warn">{part.list.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          ))}
        </div>
        <Link to={`/insights/${next.slug}`} className="group mt-14 flex items-center justify-between gap-4 rounded-2xl bg-teal p-6 text-white">
          <span><span className="block text-sm text-white/75">Read next</span><span className="text-xl font-semibold">{next.title}</span></span>
          <ArrowRight size={24} className="shrink-0 text-hivis transition-transform group-hover:translate-x-1.5" aria-hidden />
        </Link>
      </article>
    </Site>
  )
}
