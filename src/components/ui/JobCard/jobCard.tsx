import Link from 'next/link'
import { Badge } from '@/components/ui/Badge/badge'
import { JobCardThumbnail } from './jobCardThumbnail'
import type { Route } from 'next'
import type { ReactNode } from 'react'

type JobCardProps = {
  href: Route
  title: string
  organizationType: string
  organizationName: string
  badge?: ReactNode
  tags: readonly string[]
  thumbnailSrc?: string
  // 첫 화면에 보이는 카드만 eager
  thumbnailLoading?: 'eager' | 'lazy'
  // 화면에서 가장 큰 요소가 되는 카드만 high
  thumbnailFetchPriority?: 'high' | 'auto'
}

function JobCard({
  href,
  title,
  organizationType,
  organizationName,
  badge,
  tags,
  thumbnailSrc,
  thumbnailLoading = 'lazy',
  thumbnailFetchPriority = 'auto',
}: JobCardProps) {
  return (
    <article
      data-slot="job-card"
      className="group/job-card relative flex flex-col rounded-xl bg-layer-default"
    >
      <div className="relative aspect-2/1 overflow-hidden rounded-l bg-neutral-weak tablet:aspect-auto tablet:h-40">
        {thumbnailSrc && (
          <JobCardThumbnail
            src={thumbnailSrc}
            loading={thumbnailLoading}
            fetchPriority={thumbnailFetchPriority}
          />
        )}
        {badge && <div className="relative p-padding-s">{badge}</div>}
      </div>

      {/* 태그가 없어도 같은 높이 유지 */}
      <div className="flex min-h-28 flex-col gap-gap-s px-0.5 py-padding-m">
        <div className="flex flex-col gap-gap-xs">
          <p className="flex min-w-0 items-center gap-gap-xs text-label2 text-neutral-subtle">
            <span className="shrink-0">{organizationType}</span>
            <span aria-hidden>|</span>
            <span className="truncate font-medium text-neutral-muted">{organizationName}</span>
          </p>

          <h3 className="text-headline2 font-semibold text-neutral">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus-ring focus-visible:after:outline-solid"
            >
              {title}
            </Link>
          </h3>
        </div>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-gap-xs">
            {tags.map((tag) => (
              <li key={tag}>
                <Badge tone="neutral" variant="weak">
                  {tag}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

export { JobCard }
