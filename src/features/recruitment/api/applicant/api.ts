import {
  ApplicantProfileDocument,
  MyApplicationsDocument,
  PostingApplicationFormDocument,
  PostingMyApplicationsDocument,
  SaveApplicationDraftDocument,
  SubmitApplicationDocument,
  SubmittedApplicationDocument,
  type SaveApplicationDraftMutationVariables,
} from '@/gql/graphql'
import { uploadFile } from '@/lib/fileUpload'
import { requestGraphQL } from '@/lib/graphqlClient'
import { compressImage } from '@/lib/imageCompression'

async function getPostingApplicationForm(postingId: string) {
  const data = await requestGraphQL(PostingApplicationFormDocument, { id: postingId })
  return data.posting
}

async function getPostingMyApplications(postingId: string) {
  const data = await requestGraphQL(PostingMyApplicationsDocument)
  return data.myApplications.applications.filter(
    (application) => application.posting.id === postingId,
  )
}

async function getApplicantProfile() {
  const data = await requestGraphQL(ApplicantProfileDocument)
  return data.me
}

async function saveApplicationDraft(variables: SaveApplicationDraftMutationVariables) {
  const data = await requestGraphQL(SaveApplicationDraftDocument, variables)
  return data.saveApplicationDraft
}

// 제출은 저장된 지원서 id로만 가능해 지금 입력을 먼저 저장
async function submitApplication(variables: SaveApplicationDraftMutationVariables) {
  const { id } = await saveApplicationDraft(variables)
  const data = await requestGraphQL(SubmitApplicationDocument, { id })
  return data.submitApplication
}

// 저장 입력 FILE url에는 업로드 키를 보냄, 서버가 키 접두사와 S3 업로드 여부 확인
async function uploadApplicationAttachment(file: File) {
  const { fileKey } = await uploadFile(file, 'APPLICATION_ATTACHMENT')
  return fileKey
}

const APPLICATION_PHOTO_MAX_SIDE_PX = 480

// 지원서 사진은 PROFILE_IMAGE 용도로 업로드
async function uploadApplicationPhoto(file: File) {
  const { fileKey } = await uploadFile(
    await compressImage(file, APPLICATION_PHOTO_MAX_SIDE_PX),
    'PROFILE_IMAGE',
  )
  return fileKey
}

async function getMyApplications() {
  const data = await requestGraphQL(MyApplicationsDocument)
  return data.myApplications.applications
}

async function getSubmittedApplication(applicationId: string) {
  const data = await requestGraphQL(SubmittedApplicationDocument, { id: applicationId })
  return data.application
}

export {
  getApplicantProfile,
  getMyApplications,
  getPostingApplicationForm,
  getPostingMyApplications,
  getSubmittedApplication,
  saveApplicationDraft,
  submitApplication,
  uploadApplicationAttachment,
  uploadApplicationPhoto,
}
