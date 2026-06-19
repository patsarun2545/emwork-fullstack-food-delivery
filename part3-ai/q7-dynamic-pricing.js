const PRICING_RULES = {
  MAX_MULTIPLIER: 2.0,
  MAX_ABSOLUTE_PRICE: 200,
  MIN_MULTIPLIER: 1.0,
};

function applyPricingGuardrails(aiSuggestedMultiplier, basePrice) {
  const clampedMultiplier = Math.min(
    Math.max(aiSuggestedMultiplier, PRICING_RULES.MIN_MULTIPLIER),
    PRICING_RULES.MAX_MULTIPLIER,
  );
  const finalPrice = Math.min(
    basePrice * clampedMultiplier,
    PRICING_RULES.MAX_ABSOLUTE_PRICE,
  );
  return {
    finalPrice,
    multiplier: clampedMultiplier,
    aiOriginalMultiplier: aiSuggestedMultiplier,
    wasOverridden: aiSuggestedMultiplier > PRICING_RULES.MAX_MULTIPLIER,
    displayMessage:
      clampedMultiplier > 1.0
        ? `ค่าส่งช่วงเร่งด่วน (${clampedMultiplier.toFixed(1)}x)`
        : null,
  };
}

async function calculateIncentive(zoneId, getCancellationRate) {
  const rate = await getCancellationRate(zoneId);
  if (rate >= 0.25) return { bonus: 50, label: "🔥 Hot Zone +฿50/งาน" };
  if (rate >= 0.15) return { bonus: 25, label: "⚡ ช่วงเร่งด่วน +฿25/งาน" };
  return { bonus: 0, label: null };
}

module.exports = { applyPricingGuardrails, calculateIncentive };
