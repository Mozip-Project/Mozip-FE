import { ErrorState } from '@/components/ui/ErrorState/errorState'

type NotificationPanelErrorProps = {
  onRetry: () => void
}

function NotificationPanelError({ onRetry }: NotificationPanelErrorProps) {
  return (
    <ErrorState
      kind="temporary"
      size="compact"
      onRetry={onRetry}
      className="min-h-0 flex-1 pb-15"
    />
  )
}

export { NotificationPanelError }
