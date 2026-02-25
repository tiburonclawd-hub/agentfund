import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
  typescript: true,
});

export const CREDIT_PACKAGES = [
  { credits: 100, price: 10, label: '100 Credits' },
  { credits: 500, price: 45, label: '500 Credits' },
  { credits: 1000, price: 80, label: '1,000 Credits' },
  { credits: 5000, price: 350, label: '5,000 Credits' },
] as const;
