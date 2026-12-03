import { describe, expect, it } from 'vitest'
import { getContainedSize } from './imageSize'

describe('getContainedSize', () => {
  it('가로가 긴 이미지는 가로를 최대 크기에 맞추고 세로를 비율대로 줄인다', () => {
    expect(getContainedSize({ width: 4000, height: 3000 }, 1600)).toEqual({
      width: 1600,
      height: 1200,
    })
  })

  it('세로가 긴 이미지는 세로를 최대 크기에 맞추고 가로를 비율대로 줄인다', () => {
    expect(getContainedSize({ width: 3000, height: 4000 }, 1600)).toEqual({
      width: 1200,
      height: 1600,
    })
  })

  it('정사각형 이미지는 두 변 모두 최대 크기가 된다', () => {
    expect(getContainedSize({ width: 2000, height: 2000 }, 480)).toEqual({
      width: 480,
      height: 480,
    })
  })

  it('최대 크기보다 작은 이미지는 확대하지 않는다', () => {
    expect(getContainedSize({ width: 300, height: 200 }, 480)).toEqual({ width: 300, height: 200 })
  })

  it('긴 쪽이 최대 크기와 같으면 그대로 둔다', () => {
    expect(getContainedSize({ width: 480, height: 320 }, 480)).toEqual({ width: 480, height: 320 })
  })

  it('긴 쪽이 최대 크기를 1px만 넘어도 줄인다', () => {
    expect(getContainedSize({ width: 481, height: 481 }, 480)).toEqual({ width: 480, height: 480 })
  })

  it('나누어떨어지지 않는 변은 반올림한다', () => {
    expect(getContainedSize({ width: 1000, height: 333 }, 480)).toEqual({
      width: 480,
      height: 160,
    })
  })

  it('아주 길쭉한 이미지의 짧은 쪽은 최소 1px로 둔다', () => {
    expect(getContainedSize({ width: 10000, height: 2 }, 480)).toEqual({ width: 480, height: 1 })
  })
})
