import { BackLink } from '@/components/ui/BackLink/backLink'
import { cn } from '@/lib/utils'
import type { ComponentProps, ReactNode } from 'react'

type BackLinkProps = ComponentProps<typeof BackLink>

type PageHeaderProps = {
  backLink?: BackLinkProps
  title: string
  badge?: ReactNode
  description?: string
  actions?: ReactNode
  className?: string
}

function PageHeader({ backLink, title, badge, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col items-start justify-center gap-gap-xl', className)}>
      {backLink && <BackLink {...backLink} />}

      <div className="flex w-full flex-col items-start gap-gap-l tablet:flex-row tablet:items-center tablet:gap-gap-xl">
        <div className="flex w-full min-w-0 flex-col gap-gap-xs break-words break-keep tablet:flex-1">
          <div className="flex items-center gap-gap-m">
            <h1 className="min-w-0 text-heading1 font-bold text-neutral tablet:text-title3">
              {title}
            </h1>
            {badge && <div className="shrink-0">{badge}</div>}
          </div>
          {description && <p className="text-body2 text-neutral-muted">{description}</p>}
        </div>
        {actions && (
          <div className="flex w-full shrink-0 flex-wrap items-center gap-gap-m tablet:w-auto">
            {actions}
          </div>
        )}
      </div>
    </header>
  )
}

export { PageHeader }
