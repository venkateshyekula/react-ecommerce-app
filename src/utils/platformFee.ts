import type { PaymentMethod } from "../types/order";

interface PlatformFeeParams {
  subtotal: number;
  itemCount: number;
  paymentMethod: PaymentMethod;
  freeDelivery?: boolean;
}

/**
 * Calculates the platform fee from the order subtotal and checkout options.
 */
export function calculatePlatformFee({
  subtotal,
  itemCount,
  paymentMethod,
  freeDelivery = false,
}: PlatformFeeParams): number {
  if (itemCount <= 0 || subtotal <= 0) return 0;

  const baseRate = 0.02;
  const minFee = 10;
  const maxFee = 50;
  const percentageFee = Math.round(subtotal * baseRate);
  let fee = Math.min(maxFee, Math.max(minFee, percentageFee));

  if (freeDelivery && subtotal >= 2500 && paymentMethod !== "Cash on Delivery") {
    return 0;
  }

  if (paymentMethod === "Cash on Delivery") {
    fee += 5;
  }

  return fee;
}
