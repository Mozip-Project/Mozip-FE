import { useRouter } from 'next/navigation'
import { useSubmitApplicationMutation } from '@/features/recruitment/api/applicant/queries'
import type { ApplicationInput } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import { useToast } from '@/providers/toastProvider'

// 이미 제출한 지원서도 내 지원으로 이동
const ALREADY_SUBMITTED_CODE = 'APPLICATION_409'
const MY_APPLICATIONS_PATH = '/applications'

function useApplicationSubmit(postingId: string) {
  const router = useRouter()
  const { showToast } = useToast()
  const { mutate: submitApplication, isPending: isSubmitting } = useSubmitApplicationMutation()

  // 제출 뒤 뒤로 가기로 지원서 화면에 돌아오지 않도록 replace
  function moveToMyApplications() {
    router.replace(MY_APPLICATIONS_PATH)
  }

  // onFail: 제출 실패 시 화면 쪽 처리(제출 확인 창 닫기 등)
  function submit(input: ApplicationInput, onFail?: () => void) {
    submitApplication(
      { postingId, input },
      {
        onSuccess: () => {
          // TODO: 제출 완료 문구 디자이너 확인, 지금은 임시 문구
          showToast({ title: '지원서를 제출했어요' })
          moveToMyApplications()
        },
        onError: (error) => {
          if (error instanceof ApiError && error.code === ALREADY_SUBMITTED_CODE) {
            moveToMyApplications()
            return
          }
          // TODO: 실패 안내 문구·오류 코드별 안내 디자이너 확인
          onFail?.()
          showToast({
            title: '지원서를 제출하지 못했어요. 잠시 후 다시 시도해 주세요.',
            icon: 'error',
          })
        },
      },
    )
  }

  return { submit, isSubmitting }
}

export { useApplicationSubmit }
