import { useStore } from '../../store/useStore'
import { byId } from '../../utils/selectors'

/** Store state plus only the records that belong to the signed-in company. */
export function useCompany() {
  const state = useStore()
  const company = byId(state.companies, state.session.userId)
  const mine = (list) => list.filter((x) => x.companyId === company.id)
  const requirements = mine(state.requirements)
  const ids = new Set(requirements.map((r) => r.id))
  return {
    state,
    company,
    requirements,
    invoices: mine(state.invoices),
    attendance: mine(state.attendance),
    deployments: state.deployments.filter((d) => ids.has(d.requirementId)),
  }
}
