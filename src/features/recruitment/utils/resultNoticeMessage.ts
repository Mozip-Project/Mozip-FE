import type { ResultNoticeVariable } from '@/features/recruitment/types/resultNotice'
import type { MessageVariable } from '@/gql/graphql'
import { formatMonthDayWithWeekday } from '@/utils/date'

const NOTICE_VARIABLE_LABEL = {
  NAME: '이름',
  POSITION: '포지션',
  INTERVIEW_PERIOD: '면접 기간',
  INTERVIEW_AT: '면접 일시',
  INTERVIEW_LOCATION: '면접 장소',
} satisfies Record<MessageVariable, ResultNoticeVariable>

// 서버 변수를 본문 변수 이름으로
function toNoticeVariables(variables: readonly MessageVariable[]) {
  return variables.map((variable) => NOTICE_VARIABLE_LABEL[variable])
}

// 면접 첫 날 ~ 마지막 날
function formatInterviewPeriod(ranges: readonly { date: string }[]) {
  const dates = ranges.map(({ date }) => date).sort()
  const [firstDate] = dates
  const lastDate = dates.at(-1)

  if (!firstDate || !lastDate) {
    return undefined
  }
  if (firstDate === lastDate) {
    return formatMonthDayWithWeekday(firstDate)
  }
  return `${formatMonthDayWithWeekday(firstDate)} ~ ${formatMonthDayWithWeekday(lastDate)}`
}

export { formatInterviewPeriod, toNoticeVariables }
