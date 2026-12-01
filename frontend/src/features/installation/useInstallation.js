import { useMutation, useQuery } from '@tanstack/react-query'
import { getInstallationStatus, installApplication } from '../../services/installationService'

export function useInstallationStatus() {
  return useQuery({ queryKey: ['installation-status'], queryFn: getInstallationStatus })
}

export function useInstallApplication(options = {}) {
  return useMutation({ mutationFn: installApplication, ...options })
}
