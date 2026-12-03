// "lite" = phones and touch devices: no WebGL orb, no tilt, smaller canvases.
export const isLite = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer:coarse), (max-width:860px)").matches;
