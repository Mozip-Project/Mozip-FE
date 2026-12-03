type ImageSize = {
  width: number
  height: number
}

// 긴 쪽을 maxLongSidePx에 맞춰 비율대로 줄인 크기, 이미 그보다 작으면 그대로(확대하지 않음)
function getContainedSize({ width, height }: ImageSize, maxLongSidePx: number): ImageSize {
  const longSide = Math.max(width, height)
  if (longSide <= maxLongSidePx) {
    return { width, height }
  }

  const scale = maxLongSidePx / longSide
  // 아주 길쭉한 이미지의 짧은 쪽이 0이 되지 않게 최소 1
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export { getContainedSize }
export type { ImageSize }
