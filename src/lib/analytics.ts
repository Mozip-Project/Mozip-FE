type AnalyticsProperties = Record<string, string | number | boolean | null>

type Mixpanel = Awaited<ReturnType<typeof loadMixpanel>>

// 첫 화면 번들에서 빼려고 초기화할 때 불러옴, 그 전의 호출은 불러온 뒤 순서대로 실행
let mixpanelReady: Promise<Mixpanel | null> | undefined

async function loadMixpanel(token: string) {
  const { default: mixpanel } = await import('mixpanel-browser/src/loaders/loader-module-core')

  mixpanel.init(token, {
    track_pageview: 'url-with-path',
    // 위치 정보 수집 안 함
    ip: false,
    persistence: 'localStorage',
  })
  return mixpanel
}

// 토큰이 없으면 초기화하지 않아 이후 호출은 모두 무시
function initAnalytics() {
  const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN

  if (mixpanelReady || !token) {
    return
  }
  // 불러오기에 실패해도 화면 동작에는 영향 없도록 기록만 생략
  mixpanelReady = loadMixpanel(token).catch(() => null)
}

function track(eventName: string, properties?: AnalyticsProperties) {
  // 불러오는 동안 화면이 바뀌어도 호출 시점의 주소·시각으로 기록
  const calledAt = { time: Date.now() / 1000, $current_url: window.location.href }

  void mixpanelReady?.then((mixpanel) => mixpanel?.track(eventName, { ...calledAt, ...properties }))
}

// 같은 브라우저를 여러 사람이 쓸 때 새 익명 방문자로 바꿈
function resetVisitor() {
  void mixpanelReady?.then((mixpanel) => mixpanel?.reset())
}

export { initAnalytics, resetVisitor, track }
export type { AnalyticsProperties }
