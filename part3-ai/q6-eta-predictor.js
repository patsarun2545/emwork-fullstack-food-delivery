const SYSTEM_PROMPT = `
You are a delivery ETA calculator for a food delivery platform.
Always respond in JSON format only. No explanation, no markdown.

Rules:
- Minimum speed: 20 km/h in heavy_rain, 30 km/h in rain, 40 km/h in clear
- Always add prep_time_minutes before travel begins
- If calculated ETA seems unreasonably short, return error flag
`;

async function callAI(system, user) {
  return { eta_minutes: 5, confidence: "high", warning: null, error: null };
}

function applyGuardrails(aiResponse, input) {
  const speedMap = { clear: 40, rain: 30, heavy_rain: 20 };
  const speed = speedMap[input.weather] || 40;
  const minPossibleETA =
    (input.distance_km / speed) * 60 + input.prep_time_minutes;

  if (aiResponse.eta_minutes < minPossibleETA * 0.8) {
    return {
      eta_minutes: Math.ceil(minPossibleETA * 1.2),
      confidence: "low",
      warning: "AI prediction overridden by safety guardrail",
      original_ai_eta: aiResponse.eta_minutes,
    };
  }
  return aiResponse;
}

async function predictETA(distance_km, weather, prep_time_minutes) {
  const userPrompt = `
    Calculate delivery ETA:
    - distance_km: ${distance_km}
    - weather: ${weather}
    - prep_time_minutes: ${prep_time_minutes}
    Respond ONLY with JSON: { "eta_minutes": number, "confidence": string, "warning": string|null, "error": string|null }
  `;
  const aiResponse = await callAI(SYSTEM_PROMPT, userPrompt);
  return applyGuardrails(aiResponse, {
    distance_km,
    weather,
    prep_time_minutes,
  });
}

module.exports = { predictETA, applyGuardrails };
