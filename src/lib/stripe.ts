import Stripe from 'stripe';

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set');
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-01-28.clover',
    typescript: true,
  });
}

export const stripe = typeof process.env.STRIPE_SECRET_KEY === 'string' && process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2026-01-28.clover', typescript: true })
  : (null as unknown as Stripe);

export { getStripe };

export const CREDIT_PACKAGES = [
  { credits: 100, price: 10, label: '100 Credits' },
  { credits: 500, price: 45, label: '500 Credits' },
  { credits: 1000, price: 80, label: '1,000 Credits' },
  { credits: 5000, price: 350, label: '5,000 Credits' },
] as const;
