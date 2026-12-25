/** Scores out of 100: skill 60, location 30, rating 10. */
export function scoreWorker(worker, requirement) {
  const skillIndex = worker.skills.indexOf(requirement.skill)
  const skillMatch = skillIndex === 0 ? 'primary' : skillIndex > 0 ? 'secondary' : 'none'
  const locationMatch = worker.city === requirement.city
  const score =
    { primary: 60, secondary: 45, none: 0 }[skillMatch] + (locationMatch ? 30 : 0) + (worker.rating / 5) * 10
  return { worker, skillMatch, locationMatch, score: Math.round(score) }
}

/** Available workers who match on skill or city, best first. Deployable (KYC verified) workers win ties. */
export function suggestWorkers(workers, requirement) {
  return workers
    .filter((w) => w.availability === 'Available')
    .map((w) => scoreWorker(w, requirement))
    .filter((m) => m.skillMatch !== 'none' || m.locationMatch)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.worker.kyc === 'Verified') - (a.worker.kyc === 'Verified') ||
        b.worker.experience - a.worker.experience,
    )
}
