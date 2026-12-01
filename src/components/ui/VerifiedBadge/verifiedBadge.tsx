import CheckIcon from '@/assets/icons/check.svg'

type VerifiedBadgeProps = {
  label?: string
}

// 인증·확인을 마친 입력칸 안 오른쪽 표시
function VerifiedBadge({ label = '인증 완료' }: VerifiedBadgeProps) {
  return (
    <span className="flex items-center gap-gap-xs text-label1 font-semibold text-positive">
      <CheckIcon aria-hidden className="size-4" />
      {label}
    </span>
  )
}

export { VerifiedBadge }
