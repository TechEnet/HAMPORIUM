// Compatibility exports for any remaining legacy imports. No overlay or delay.
export const runHamporiumUiTransition = (onCovered) => {
  if (typeof onCovered !== "function") return false;
  onCovered();
  return true;
};

export const runHamporiumRouteTransition = (to, navigate) => {
  if (typeof navigate !== "function") return false;
  navigate(to);
  return true;
};

const HamporiumNavigationTransition = () => null;
export default HamporiumNavigationTransition;
