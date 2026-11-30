import { ErrorState } from '@/components/ui/ErrorState/errorState'

function ApplicationFormError() {
  return (
    <>
      <h1 className="sr-only">지원서 작성</h1>
      <ErrorState kind="temporary" homeHref="/" className="page-min-height" />
    </>
  )
}

export { ApplicationFormError }
