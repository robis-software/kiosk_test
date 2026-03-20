// auth/login-redirect.guard.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const loginRedirectGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  // const isLoggedIn = !!sessionStorage.getItem('user');
  const cookies = document.cookie.split('=');

  if (cookies[1]) {
    router.navigate(['/home']);
    return false;
  }

  return true;
};
