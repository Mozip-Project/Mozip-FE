// 계정 설정의 소속 단체 한 줄, 서버 소속 정보를 화면 표시용으로 바꾼 값
type AffiliatedOrganization = {
  id: string
  name: string
  // 없거나 불러오지 못하면 이름 첫 글자 표시
  logoUrl: string | null
  roleLabel: string
  teamName: string
}

export type { AffiliatedOrganization }
