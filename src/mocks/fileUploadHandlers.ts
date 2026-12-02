import { delay, http, HttpResponse } from 'msw'
import { FILE_UPLOAD_PURPOSES, type FileUploadPurpose } from '@/lib/fileUpload'
import { MOCK_RESPONSE_DELAY_MS } from './responseDelay'

// 실제 저장소 대신 MSW가 받는 업로드 주소
const MOCK_STORAGE_ORIGIN = 'https://upload.mock.mozip.test'
// 실제 저장소(S3)처럼 다른 주소에서 올리는 요청을 허용, jsdom의 XMLHttpRequest는 CORS를 검사함
const STORAGE_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT',
  'Access-Control-Allow-Headers': 'Content-Type',
}
const MB = 1024 * 1024

const IMAGE_TYPES = ['image/png', 'image/jpeg']
const PDF_TYPE = 'application/pdf'

type UploadLimit = {
  acceptedTypes: readonly string[]
  maxSizeBytes: number
}

// 백엔드가 알려 준 용도별 제한
const UPLOAD_LIMIT_BY_PURPOSE = {
  ORG_LOGO: {
    acceptedTypes: [...IMAGE_TYPES, 'image/webp', 'image/svg+xml'],
    maxSizeBytes: 5 * MB,
  },
  POSTING_IMAGE: { acceptedTypes: [...IMAGE_TYPES, 'image/webp'], maxSizeBytes: 10 * MB },
  ENROLLMENT_CERT: { acceptedTypes: [...IMAGE_TYPES, PDF_TYPE], maxSizeBytes: 10 * MB },
  // 백엔드 미정, 정보 수정 화면의 사진 선택 기준(PNG·JPG, 10MB)으로 가정
  PROFILE_IMAGE: { acceptedTypes: IMAGE_TYPES, maxSizeBytes: 10 * MB },
  ORG_PROOF: { acceptedTypes: [PDF_TYPE, ...IMAGE_TYPES], maxSizeBytes: 10 * MB },
  // 명세 초안 값
  APPLICATION_ATTACHMENT: { acceptedTypes: [PDF_TYPE], maxSizeBytes: 20 * MB },
} satisfies Record<FileUploadPurpose, UploadLimit>

type PresignedUrlRequest = {
  purpose: FileUploadPurpose
  fileName: string
  contentType: string
  size: number
}

// 업로드한 파일을 새로고침 전까지 보관해 같은 주소로 다시 보여 줌
const uploadedFiles = new Map<string, Blob>()
let uploadSequence = 0

function resetUploadedFiles() {
  uploadedFiles.clear()
  uploadSequence = 0
}

function getUploadedFileUrl(fileKey: string) {
  return `${MOCK_STORAGE_ORIGIN}/${fileKey}`
}

function restError(status: number, code: string, message: string) {
  return HttpResponse.json({ success: false, code, message, data: null }, { status })
}

// 받은 용도만 MSW가 응답, 나머지는 응답하지 않아 실제 서버로 감
function createFileUploadHandlers(mockedPurposes: readonly FileUploadPurpose[]) {
  return [
    http.post<never, PresignedUrlRequest>('*/api/files/presigned-url', async ({ request }) => {
      // 실제 서버로 넘길 때 본문이 남아 있도록 복사본에서 읽음
      const { purpose, fileName, contentType, size } = await request.clone().json()
      if (!mockedPurposes.includes(purpose)) {
        return undefined
      }
      await delay(MOCK_RESPONSE_DELAY_MS)
      const { acceptedTypes, maxSizeBytes } = UPLOAD_LIMIT_BY_PURPOSE[purpose]

      if (size > maxSizeBytes) {
        return restError(413, 'FILE_413', '허용 용량을 초과했어요.')
      }
      if (!acceptedTypes.includes(contentType)) {
        return restError(415, 'FILE_415', '허용하지 않는 파일 형식이에요.')
      }

      uploadSequence += 1
      const extension = fileName.split('.').pop() ?? 'bin'
      const fileKey = `${purpose.toLowerCase()}/mock-${uploadSequence}.${extension}`
      const fileUrl = getUploadedFileUrl(fileKey)

      return HttpResponse.json({
        success: true,
        code: 'OK',
        message: '요청이 성공했습니다.',
        data: { uploadUrl: fileUrl, fileKey, fileUrl },
      })
    }),

    http.options(
      `${MOCK_STORAGE_ORIGIN}/*`,
      () => new HttpResponse(null, { status: 204, headers: STORAGE_CORS_HEADERS }),
    ),

    http.put(`${MOCK_STORAGE_ORIGIN}/*`, async ({ request }) => {
      uploadedFiles.set(new URL(request.url).pathname.slice(1), await request.blob())
      return new HttpResponse(null, { status: 200, headers: STORAGE_CORS_HEADERS })
    }),

    http.get(`${MOCK_STORAGE_ORIGIN}/*`, ({ request }) => {
      const file = uploadedFiles.get(new URL(request.url).pathname.slice(1))

      if (!file) {
        return new HttpResponse(null, { status: 404, headers: STORAGE_CORS_HEADERS })
      }
      return new HttpResponse(file, {
        headers: { ...STORAGE_CORS_HEADERS, 'Content-Type': file.type },
      })
    }),
  ]
}

// 단체 로고·증빙·공고 이미지·지원서 첨부는 단체·공고·지원서 API와 함께 실서버로 보냄
const SERVER_UPLOAD_PURPOSES: readonly FileUploadPurpose[] = [
  'ORG_LOGO',
  'ORG_PROOF',
  'POSTING_IMAGE',
  'APPLICATION_ATTACHMENT',
]

const fileUploadHandlers = createFileUploadHandlers(
  FILE_UPLOAD_PURPOSES.filter((purpose) => !SERVER_UPLOAD_PURPOSES.includes(purpose)),
)
// 프로필 사진 업로드만 확인하는 테스트에서 server.use로 붙임
const profileImageUploadHandlers = createFileUploadHandlers(['PROFILE_IMAGE'])
// 로고 업로드가 필요한 테스트에서 server.use로 붙임
const orgLogoUploadHandlers = createFileUploadHandlers(['ORG_LOGO'])
// 단체 증빙 업로드가 필요한 테스트에서 server.use로 붙임
const orgProofUploadHandlers = createFileUploadHandlers(['ORG_PROOF'])
// 공고 이미지 업로드가 필요한 테스트에서 server.use로 붙임
const postingImageUploadHandlers = createFileUploadHandlers(['POSTING_IMAGE'])

export {
  STORAGE_CORS_HEADERS,
  fileUploadHandlers,
  getUploadedFileUrl,
  orgLogoUploadHandlers,
  orgProofUploadHandlers,
  postingImageUploadHandlers,
  profileImageUploadHandlers,
  resetUploadedFiles,
}
