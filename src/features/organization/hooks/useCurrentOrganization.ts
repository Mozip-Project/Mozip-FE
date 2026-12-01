import { useMeQuery } from '@/features/account/api/queries'
import {
  resolveCurrentOrganizationId,
  toUniqueOrganizations,
} from '@/features/organization/utils/currentOrganization'

function useCurrentOrganization(savedOrganizationId: string | undefined) {
  const meQuery = useMeQuery()
  const me = meQuery.data

  return {
    meQuery,
    myUserId: me?.id,
    organizations: me ? toUniqueOrganizations(me.memberships) : [],
    currentOrganizationId: me
      ? resolveCurrentOrganizationId(savedOrganizationId, me.memberships)
      : null,
  }
}

export { useCurrentOrganization }
