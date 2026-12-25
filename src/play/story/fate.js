// What a job leaves on the parcel. rough: how hard it was treated (0 = not at all); glass suffers earlier.
export const DEG = Math.PI / 180;
export const dentOf = (r, F) => { const h = r?.rough || 0; if (h <= 0) return 0; const k = h * (F.glass ? 1.6 : 1); return k >= 5 ? 2 : k >= 2 ? 1 : 0; };
