const VARIABLE_PATTERN = /\{([^{}]+)\}/g

// 값이 없는 변수는 `{변수}` 그대로 유지
function fillMessageVariables(template: string, values: Partial<Record<string, string>>) {
  return template.replace(VARIABLE_PATTERN, (token, name: string) =>
    Object.hasOwn(values, name) ? (values[name] ?? token) : token,
  )
}

export { fillMessageVariables }
