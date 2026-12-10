import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

type Detail = {
  title: string
  description: string
  href?: string
}

export default function PageDetails({ title, items, questions, action }: {
  title: string
  items: Detail[]
  questions?: { question: string; answer: string }[]
  action?: { label: string; href: string }
}) {
  return (
    <section className="border-t border-slate-200 bg-[#f1f5f9] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="mb-6 text-3xl font-semibold tracking-tight text-[#10203a] sm:text-4xl">{title}</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {items.map(item => (
            <li key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-semibold text-[#10203a]">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#475569]">{item.description}</p>
              {item.href && (
                <Link href={item.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-800 hover:underline">
                  İnceleyin <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only"> · {item.title}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
        {questions && (
          <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_2fr]">
            <h3 className="text-2xl font-semibold tracking-tight text-[#10203a]">Sık sorulan sorular</h3>
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">
              {questions.map(({ question, answer }) => (
                <details key={question} className="py-4">
                  <summary className="cursor-pointer font-semibold text-[#10203a] hover:text-blue-800">{question}</summary>
                  <p className="mt-2 text-sm leading-6 text-[#475569]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        )}
        {action && (
          <Link href={action.href} className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#10203a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d3557]">
            {action.label} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  )
}
