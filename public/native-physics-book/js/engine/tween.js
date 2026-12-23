// Hàm easing và nội suy dùng chung cho mọi chuyển động.
export const ease = {
  linear: (k) => k,
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
  in: (k) => k * k * k,
  /** lò xo tắt dần — nảy nhẹ rồi đứng yên */
  spring: (k) => 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 6),
  outBack: (k) => {
    const c1 = 1.5, c3 = c1 + 1;
    return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
  },
};

export const lerp = (a, b, k) => a + (b - a) * k;
