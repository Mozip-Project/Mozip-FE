import { useMutation } from '@tanstack/react-query'
import { login, logout } from './api'

function useLoginMutation() {
  return useMutation({ mutationFn: login })
}

// AUTH_006이면 쿠키가 남아 있어 error로 전달
function useLogoutMutation() {
  return useMutation({ mutationFn: logout })
}

export { useLoginMutation, useLogoutMutation }
