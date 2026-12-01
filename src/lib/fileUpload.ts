import { requestRest } from './restClient'

const PRESIGNED_URL_PATH = '/api/files/presigned-url'
// 로그인 전에 호출 가능, 서버가 purpose를 PROFILE_IMAGE로 고정
const SIGNUP_PROFILE_IMAGE_URL_PATH = '/api/files/presigned-url/signup-profile-image'

// 용도마다 서버의 허용 형식·용량이 다름
const FILE_UPLOAD_PURPOSES = [
  'ORG_LOGO',
  'POSTING_IMAGE',
  'ENROLLMENT_CERT',
  'APPLICATION_ATTACHMENT',
  // TODO: 백엔드에 프로필 사진 용도 추가 요청 중, 이름·형식·용량 확정되면 맞춤
  'PROFILE_IMAGE',
  // TODO: 단체 등록 증빙 용도가 서버에 없어 임시 이름, 백엔드 확정되면 맞춤
  'ORGANIZATION_PROOF',
] as const

type FileUploadPurpose = (typeof FILE_UPLOAD_PURPOSES)[number]

type UploadedFile = {
  // GraphQL mutation에 넘기는 키
  fileKey: string
  // 업로드 후 이미지 등을 보여 줄 주소
  fileUrl: string
}

type PresignedUpload = UploadedFile & {
  uploadUrl: string
}

// 업로드 단계의 실패를 이어지는 저장 실패와 구분, 원인은 cause에 보관
class FileUploadError extends Error {
  constructor(cause: unknown) {
    super('파일을 업로드하지 못했습니다.', { cause })
    this.name = 'FileUploadError'
  }
}

function readString(source: unknown, key: string) {
  if (typeof source !== 'object' || source === null) {
    return undefined
  }
  const value: unknown = Reflect.get(source, key)
  return typeof value === 'string' ? value : undefined
}

function toPresignedUpload(data: unknown): PresignedUpload {
  const uploadUrl = readString(data, 'uploadUrl')
  const fileKey = readString(data, 'fileKey')
  const fileUrl = readString(data, 'fileUrl')

  if (!uploadUrl || !fileKey || !fileUrl) {
    throw new Error('업로드 주소 응답 형식이 올바르지 않습니다.')
  }
  return { uploadUrl, fileKey, fileUrl }
}

type UploadOptions = {
  // 저장소로 보내는 동안의 진행률(0~100), 넘기면 진행률을 알 수 있는 XMLHttpRequest로 보냄
  onProgress?: (percent: number) => void
  // 취소하면 FileUploadError로 끝나고 호출부는 signal.aborted로 구분
  signal?: AbortSignal
}

// 서버를 거치지 않고 발급받은 주소로 파일을 직접 올린 뒤 fileKey 반환, 실패는 FileUploadError
async function uploadFile(
  file: File,
  purpose: FileUploadPurpose,
  options: UploadOptions = {},
): Promise<UploadedFile> {
  try {
    return await sendFile(file, PRESIGNED_URL_PATH, { purpose }, options)
  } catch (error) {
    throw new FileUploadError(error)
  }
}

// 회원가입 전 프로필 사진, 받은 fileKey를 가입 요청의 profileImageUrl로 보냄
async function uploadSignupProfileImage(file: File): Promise<UploadedFile> {
  try {
    return await sendFile(file, SIGNUP_PROFILE_IMAGE_URL_PATH, {})
  } catch (error) {
    throw new FileUploadError(error)
  }
}

function throwIfAborted(signal: AbortSignal | undefined) {
  if (signal?.aborted) {
    throw new DOMException('업로드를 취소했습니다.', 'AbortError')
  }
}

// fetch는 업로드 진행률을 알려 주지 않아 진행률이 필요할 때만 사용
function putWithProgress(
  uploadUrl: string,
  file: File,
  { onProgress, signal }: UploadOptions,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('PUT', uploadUrl)
    request.setRequestHeader('Content-Type', file.type)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.round((event.loaded / event.total) * 100))
      }
    }
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        resolve()
        return
      }
      reject(new Error(`파일 업로드 실패 (HTTP ${request.status})`))
    }
    request.onerror = () => reject(new Error('파일 업로드 실패 (네트워크)'))
    request.onabort = () => reject(new DOMException('업로드를 취소했습니다.', 'AbortError'))
    signal?.addEventListener('abort', () => request.abort(), { once: true })
    request.send(file)
  })
}

async function sendFile(
  file: File,
  presignedUrlPath: string,
  extraBody: { purpose?: FileUploadPurpose },
  options: UploadOptions = {},
): Promise<UploadedFile> {
  const { uploadUrl, fileKey, fileUrl } = toPresignedUpload(
    await requestRest(presignedUrlPath, {
      method: 'POST',
      body: { ...extraBody, fileName: file.name, contentType: file.type, size: file.size },
    }),
  )

  // 업로드 주소 발급은 취소할 수 없어 받은 뒤 확인
  throwIfAborted(options.signal)
  if (options.onProgress) {
    await putWithProgress(uploadUrl, file, options)
    return { fileKey, fileUrl }
  }

  // 저장소 주소라 로그인 쿠키를 보내지 않음
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
    signal: options.signal,
  })
  if (!response.ok) {
    throw new Error(`파일 업로드 실패 (HTTP ${response.status})`)
  }
  return { fileKey, fileUrl }
}

export { FILE_UPLOAD_PURPOSES, FileUploadError, uploadFile, uploadSignupProfileImage }
export type { FileUploadPurpose, UploadedFile, UploadOptions }
