const organizationKeys = {
  all: ['organization'] as const,
  detail: (organizationId: string) => ['organization', organizationId, 'detail'] as const,
  members: (organizationId: string) => ['organization', organizationId, 'members'] as const,
  opening: (organizationId: string) => ['organization', organizationId, 'opening'] as const,
  openingNoticeSeen: (organizationId: string) =>
    ['organization', organizationId, 'openingNoticeSeen'] as const,
  myReviews: ['organization', 'myReviews'] as const,
  registerSchool: ['organization', 'registerSchool'] as const,
  keywordSuggestions: (prefix: string) => ['organization', 'keywordSuggestions', prefix] as const,
}

export { organizationKeys }
