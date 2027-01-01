/** An unknown quote must stay distinct from confirmed free delivery. */
export function cartDeliveryLabel(quote, formatAmount, pending = "Calculated at checkout", free = "Free") {
  if (!quote?.checked) return pending;
  if (!quote.serviceable) return "Unavailable";
  if (quote.fee == null || !Number.isFinite(Number(quote.fee)) || Number(quote.fee) < 0) return pending;
  return Number(quote.fee) === 0 ? free : formatAmount(quote.fee);
}

/** Same per-order fee in the bag, checkout and local preview. Only include a confirmed delivery charge. */
export function calculateCartBill(subtotal, lineCount, quote, coupon) {
  const platformFee = lineCount ? 1.2 : 0;
  const discount = Number(coupon?.discountAmount || 0);
  const deliveryFee = quote?.checked && quote.serviceable ? Number(quote.fee || 0) : 0;
  const total = Math.max(0, subtotal + deliveryFee + platformFee - discount);
  return { subtotal, platformFee, discount, deliveryFee, total, code: coupon?.code };
}
