const accountKeys = {
  me: ['account', 'me'] as const,
  myAccount: ['account', 'me', 'account'] as const,
}

const accountMutationKeys = {
  notificationSettings: ['account', 'notificationSettings'] as const,
}

export { accountKeys, accountMutationKeys }
