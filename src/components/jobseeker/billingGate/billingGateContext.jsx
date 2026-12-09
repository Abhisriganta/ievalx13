import React, { createContext, useCallback, useContext, useMemo } from 'react';

/**
 * Billing gate for prepaid jobseeker features (e.g. QUICK_INTERVIEW).
 *
 * API used by consumers:
 *   confirmFeature(featureCode) -> Promise<{ feature, expected } | null>
 *       null  = user cancelled / not allowed → caller should abort
 *       object = proceed; `expected` is the price the user agreed to (paise) or null
 *   refresh()          -> refresh wallet/balance after a charge
 *   handleError(err)   -> react to a billing refusal (HTTP 402)
 *
 * Without a <BillingGateProvider>, useBillingGate() returns a pass-through gate,
 * so pages keep working and the backend remains the source of truth (402 → wallet_error).
 */

const passThroughGate = {
  confirmFeature: async (feature) => ({ feature, expected: null }),
  refresh: () => {},
  handleError: () => {},
};

const BillingGateContext = createContext(null);

export const BillingGateProvider = ({
  children,
  onConfirmFeature,   // async (feature) => { expected } | null   (e.g. open a price-confirm dialog)
  onRefresh,          // () => void                               (e.g. refetch wallet balance)
  onBillingError,     // (err) => void                            (e.g. open top-up dialog on 402)
}) => {
  const confirmFeature = useCallback(
    async (feature) => {
      if (!onConfirmFeature) return passThroughGate.confirmFeature(feature);
      const res = await onConfirmFeature(feature);
      return res ? { feature, expected: res.expected ?? null } : null;
    },
    [onConfirmFeature],
  );

  const refresh = useCallback(() => { onRefresh?.(); }, [onRefresh]);

  const handleError = useCallback(
    (err) => {
      const status = err?.status ?? err?.response?.status;
      if (status === 402) onBillingError?.(err);
    },
    [onBillingError],
  );

  const value = useMemo(
    () => ({ confirmFeature, refresh, handleError }),
    [confirmFeature, refresh, handleError],
  );

  return <BillingGateContext.Provider value={value}>{children}</BillingGateContext.Provider>;
};

export const useBillingGate = () => useContext(BillingGateContext) ?? passThroughGate;

export default BillingGateContext;