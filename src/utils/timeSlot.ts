import { toTimeValue } from '@/utils/time'

const MINUTES_PER_HOUR = 60

type SlotDateGroup = { date: string; slotKeys: string[] }

// 칸 키는 칸 시작 시각 'YYYY-MM-DDTHH:mm'
function toSlotKey(date: string, time: string) {
  return `${date}T${time}`
}

function getSlotDate(slotKey: string) {
  return slotKey.slice(0, 10)
}

function getSlotEndTime(time: string, slotMinutes: number) {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)

  return toTimeValue(hours * MINUTES_PER_HOUR + minutes + slotMinutes)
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

export { getSlotDate, getSlotEndTime, groupSlotKeysByDate, toSlotKey }
export type { SlotDateGroup }
