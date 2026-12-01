import CheckIcon from '@/assets/icons/check.svg'

// 인증을 마친 번호·메일 입력칸 안 오른쪽 표시
function VerifiedBadge() {
  return (
    <span className="flex items-center gap-gap-xs text-label1 font-semibold text-positive">
      <CheckIcon aria-hidden className="size-4" />
      인증 완료
    </span>
  )
}

export { VerifiedBadge }
