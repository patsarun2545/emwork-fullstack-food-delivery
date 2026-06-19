function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const STALE_THRESHOLD_MS = 2 * 60 * 1000;
const TIE_BREAKER_THRESHOLD_KM = 0.5;
const INITIAL_RADIUS_KM = 5;
const MAX_RADIUS_KM = 20;
const RADIUS_STEP_KM = 5;

function assignRider(order, riders) {
  const now = Date.now();
  for (
    let radius = INITIAL_RADIUS_KM;
    radius <= MAX_RADIUS_KM;
    radius += RADIUS_STEP_KM
  ) {
    const candidates = riders
      .filter((r) => now - r.lastUpdatedAt <= STALE_THRESHOLD_MS)
      .filter((r) => r.status === "AVAILABLE")
      .map((r) => ({
        ...r,
        distance: haversineDistance(
          order.restaurant.lat,
          order.restaurant.lng,
          r.lat,
          r.lng,
        ),
      }))
      .filter((r) => r.distance <= radius);

    if (candidates.length === 0) continue;

    candidates.sort((a, b) => a.distance - b.distance);
    const closest = candidates[0];
    const tied = candidates.filter(
      (r) => r.distance - closest.distance <= TIE_BREAKER_THRESHOLD_KM,
    );

    if (tied.length > 1) {
      tied.sort((a, b) => b.rating - a.rating);
      return { rider: tied[0], radius, reason: "tie-breaker-by-rating" };
    }
    return { rider: closest, radius, reason: "closest-distance" };
  }
  return {
    rider: null,
    radius: MAX_RADIUS_KM,
    reason: "no-rider-available",
    fallbackAction: "QUEUE_ORDER",
  };
}

module.exports = { assignRider, haversineDistance };
