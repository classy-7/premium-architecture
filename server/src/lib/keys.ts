import crypto from 'crypto';

export const generateApiKey = () => `orb_live_${crypto.randomBytes(24).toString('hex')}`;

export const timingSafeEqual = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
};
