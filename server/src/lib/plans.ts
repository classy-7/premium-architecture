export type PlanId = 'FREE' | 'PRO' | 'SCALE';

export const PLANS: Record<
  PlanId,
  {
    id: PlanId;
    name: string;
    priceMonthly: number;
    tagline: string;
    monitors: number;
    eventsPerMonth: number;
    retentionDays: number;
    seats: number;
    features: string[];
  }
> = {
  FREE: {
    id: 'FREE',
    name: 'Free',
    priceMonthly: 0,
    tagline: 'For side projects and evaluation',
    monitors: 3,
    eventsPerMonth: 50_000,
    retentionDays: 7,
    seats: 1,
    features: [
      '3 API monitors',
      '50k events / month',
      '7-day data retention',
      'Community support',
    ],
  },
  PRO: {
    id: 'PRO',
    name: 'Pro',
    priceMonthly: 49,
    tagline: 'For production teams shipping daily',
    monitors: 50,
    eventsPerMonth: 2_000_000,
    retentionDays: 90,
    seats: 10,
    features: [
      '50 API monitors',
      '2M events / month',
      '90-day data retention',
      'Incident alerting',
      'Priority support',
    ],
  },
  SCALE: {
    id: 'SCALE',
    name: 'Scale',
    priceMonthly: 199,
    tagline: 'For platform and infra organizations',
    monitors: 500,
    eventsPerMonth: 25_000_000,
    retentionDays: 365,
    seats: 100,
    features: [
      '500 API monitors',
      '25M events / month',
      '1-year data retention',
      'SSO / SAML',
      'Dedicated support engineer',
      '99.99% uptime SLA',
    ],
  },
};

export const PLAN_IDS = Object.keys(PLANS) as PlanId[];
