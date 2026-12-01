const authKeys = {
  schools: (keyword: string) => ['auth', 'schools', keyword] as const,
  // 다시 받을 때마다 발송 결과를 새로 조회
  schoolEmailStatus: (email: string, sendCount: number) =>
    ['auth', 'schoolEmailStatus', email, sendCount] as const,
}

export { authKeys }
