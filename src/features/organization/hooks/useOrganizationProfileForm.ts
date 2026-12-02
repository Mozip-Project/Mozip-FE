import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  createOrganizationProfileSchema,
  type OrganizationProfileValues,
} from '@/features/organization/schemas/organizationProfileSchema'
import {
  isStudentCouncil,
  toOrganizationProfileValues,
} from '@/features/organization/utils/organizationProfile'
import type { OrganizationProfileFieldsFragment } from '@/gql/graphql'

// 단체 프로필 화면과 승인 후 프로필 설정 화면이 같은 검증·기본값 사용
function useOrganizationProfileForm(organization: OrganizationProfileFieldsFragment) {
  return useForm<OrganizationProfileValues>({
    mode: 'onChange',
    resolver: zodResolver(
      createOrganizationProfileSchema({
        isStudentCouncil: isStudentCouncil(organization),
        hasSavedLogo: organization.logoUrl !== null,
      }),
    ),
    defaultValues: toOrganizationProfileValues(organization),
  })
}

export { useOrganizationProfileForm }
