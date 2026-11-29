export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  landingUrl: process.env.NEXT_PUBLIC_LANDING_URL || 'http://localhost:3000',
};

export const API_URL = config.apiUrl;
export const LANDING_URL = config.landingUrl;
