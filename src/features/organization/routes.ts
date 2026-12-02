import type { Route } from 'next'

const ORGANIZATION_START_PATH = '/organizations/start' satisfies Route
const ORGANIZATION_NEW_PATH = '/organizations/new' satisfies Route
const ORGANIZATION_PENDING_PATH = '/organizations/pending' satisfies Route
const ORGANIZATION_PROFILE_SETUP_PATH = '/manage/organization-setup' satisfies Route

export {
  ORGANIZATION_NEW_PATH,
  ORGANIZATION_PENDING_PATH,
  ORGANIZATION_PROFILE_SETUP_PATH,
  ORGANIZATION_START_PATH,
}
