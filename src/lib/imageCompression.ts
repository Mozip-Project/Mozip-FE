import { getContainedSize } from '@/utils/imageSize'

// 움직일 수 있는 GIF·WebP와 벡터인 SVG는 변환하지 않도록 정지 이미지 형식만 허용
const COMPRESSIBLE_TYPES = ['image/png', 'image/jpeg']
const WEBP_TYPE = 'image/webp'
const JPEG_TYPE = 'image/jpeg'
const OUTPUT_QUALITY = 0.8
const EXTENSION_BY_TYPE: Record<string, string> = {
  [WEBP_TYPE]: 'webp',
  [JPEG_TYPE]: 'jpg',
}

function encodeCanvas(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, OUTPUT_QUALITY))
}

// WebP로 내보내지 못하는 브라우저(Safari)는 요청과 다른 형식을 돌려줌, 투명 배경이 없는 JPEG 원본만 JPEG로 대체
async function encodeImage(canvas: HTMLCanvasElement, sourceType: string) {
  const webp = await encodeCanvas(canvas, WEBP_TYPE)
  if (webp?.type === WEBP_TYPE) {
    return webp
  }
  if (sourceType !== JPEG_TYPE) {
    return null
  }
  const jpeg = await encodeCanvas(canvas, JPEG_TYPE)
  return jpeg?.type === JPEG_TYPE ? jpeg : null
}

function replaceExtension(fileName: string, extension: string) {
  const baseName = fileName.replace(/\.[^.]*$/, '')
  return `${baseName || fileName}.${extension}`
}

// 업로드 전에 긴 쪽을 maxLongSidePx 이하로 줄이고 다시 압축, 줄일 수 없거나 더 커지면 원본 반환
async function compressImage(file: File, maxLongSidePx: number): Promise<File> {
  if (!COMPRESSIBLE_TYPES.includes(file.type) || typeof createImageBitmap !== 'function') {
    return file
  }

  try {
    // 촬영 방향(EXIF)을 픽셀에 반영
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    try {
      const { width, height } = getContainedSize(bitmap, maxLongSidePx)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (!context) {
        return file
      }
      context.imageSmoothingQuality = 'high'
      context.drawImage(bitmap, 0, 0, width, height)

      const blob = await encodeImage(canvas, file.type)
      const extension = blob ? EXTENSION_BY_TYPE[blob.type] : undefined
      if (!blob || !extension || blob.size >= file.size) {
        return file
      }
      return new File([blob], replaceExtension(file.name, extension), {
        type: blob.type,
        lastModified: file.lastModified,
      })
    } finally {
      bitmap.close()
    }
  } catch {
    // 압축 실패가 업로드를 막지 않도록 원본 사용
    return file
  }
}

export { compressImage }
