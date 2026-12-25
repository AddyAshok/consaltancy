// Approximate road distances between the demo cities, in km.
const CITY_KM = {
  'Mumbai|Pune': 150, 'Bengaluru|Pune': 840, 'Hyderabad|Pune': 560, 'Chennai|Pune': 1190, 'Bengaluru|Mumbai': 985,
  'Hyderabad|Mumbai': 710, 'Chennai|Mumbai': 1335, 'Bengaluru|Hyderabad': 570, 'Bengaluru|Chennai': 345, 'Chennai|Hyderabad': 630,
}

/** Between cities: the table above. Within a city: a stable mock distance of 2 to 19 km. */
export function distanceKm(worker, requirement) {
  if (worker.city !== requirement.city) return CITY_KM[[worker.city, requirement.city].sort().join('|')] ?? 1000
  const seed = [...`${worker.id}${requirement.id}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7)
  return 2 + (seed % 18)
}

/** Score out of 100: skill 60, distance 30 (falls to zero at 100 km), rating 10. */
export function scoreWorker(worker, requirement) {
  const skillIndex = worker.skills.indexOf(requirement.skill)
  const skillMatch = skillIndex === 0 ? 'primary' : skillIndex > 0 ? 'secondary' : 'none'
  const distance = distanceKm(worker, requirement)
  const skill = { primary: 60, secondary: 45, none: 0 }[skillMatch]
  const near = 30 * Math.max(0, 1 - distance / 100)
  const rating = (worker.rating / 5) * 10
  const parts = [['Skill', skill, 60], ['Distance', Math.round(near), 30], ['Rating', Math.round(rating), 10]]
  return { worker, skillMatch, distance, score: Math.round(skill + near + rating), parts }
}

/** Available workers who have the skill or live in the city, best first. KYC-verified workers win ties. */
export function suggestWorkers(workers, requirement) {
  return workers
    .filter((w) => w.availability === 'Available')
    .map((w) => scoreWorker(w, requirement))
    .filter((m) => m.skillMatch !== 'none' || m.worker.city === requirement.city)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.worker.kyc === 'Verified') - (a.worker.kyc === 'Verified') ||
        b.worker.experience - a.worker.experience,
    )
}
