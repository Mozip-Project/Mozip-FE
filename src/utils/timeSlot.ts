import { toTimeValue } from '@/utils/time'

const MINUTES_PER_HOUR = 60
const END_OF_DAY_TIME = '24:00'

type SlotDateGroup = { date: string; slotKeys: string[] }

// 칸 키는 칸 시작 시각 'YYYY-MM-DDTHH:mm'
function toSlotKey(date: string, time: string) {
  return `${date}T${time}`
}

function getSlotDate(slotKey: string) {
  return slotKey.slice(0, 10)
}

function getSlotTime(slotKey: string) {
  return slotKey.slice(11, 16)
}

function getSlotEndTime(time: string, slotMinutes: number) {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)

  return toTimeValue(hours * MINUTES_PER_HOUR + minutes + slotMinutes)
}

// 구간을 간격마다 잘라 길이가 들어가는 시작 시각('HH:mm')만, 구간 끝 자투리와 자정을 넘는 칸은 제외
function getIntervalStartTimes(
  startTime: string,
  endTime: string,
  durationMinutes: number,
  intervalMinutes: number,
) {
  if (durationMinutes <= 0 || intervalMinutes <= 0) {
    return []
  }

  const startTimes: string[] = []
  for (let time = startTime; time < END_OF_DAY_TIME; time = getSlotEndTime(time, intervalMinutes)) {
    const end = getSlotEndTime(time, durationMinutes)
    if (end > endTime || end >= END_OF_DAY_TIME) {
      break
    }
    startTimes.push(time)
  }
  return startTimes
}

// 날짜·시각 순으로 정렬해 날짜별로 묶음
function groupSlotKeysByDate(slotKeys: readonly string[]): SlotDateGroup[] {
  const groups: SlotDateGroup[] = []

  for (const slotKey of [...slotKeys].sort()) {
    const date = getSlotDate(slotKey)
    const lastGroup = groups.at(-1)

    if (lastGroup?.date === date) {
      lastGroup.slotKeys.push(slotKey)
    } else {
      groups.push({ date, slotKeys: [slotKey] })
    }
  }

  return groups
}

export {
  getIntervalStartTimes,
  getSlotDate,
  getSlotEndTime,
  getSlotTime,
  groupSlotKeysByDate,
  toSlotKey,
}
export type { SlotDateGroup }
