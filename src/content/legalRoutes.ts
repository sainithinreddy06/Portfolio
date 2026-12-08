export const legalRoutes = [
  { path: '/privacy-policy', title: 'Privacy Policy' },
  { path: '/terms-and-conditions', title: 'Terms & Conditions' },
  { path: '/cookie-policy', title: 'Cookie Policy' },
  { path: '/accessibility', title: 'Accessibility' },
  { path: '/cookie-preferences', title: 'Cookie Preferences' },
] as const;

export function isLegalRoute(path: string): boolean {
  return legalRoutes.some(route => route.path === path.replace(/\/$/, ''));
}
