import { useStore } from '../../store/useStore'
import { activeDeployment, byId } from '../../utils/selectors'

/** Store state plus the signed-in worker and their current assignment (if any). */
export function useWorker() {
  const state = useStore()
  const worker = byId(state.workers, state.session.userId)
  const deployment = activeDeployment(state, worker.id)
  const requirement = deployment && byId(state.requirements, deployment.requirementId)
  const company = requirement && byId(state.companies, requirement.companyId)
  return { state, worker, deployment, requirement, company }
}
