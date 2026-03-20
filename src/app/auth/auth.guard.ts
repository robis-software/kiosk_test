// src/app/auth/auth.guard.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const isLoggedIn = localStorage.getItem('token');
  // const cookies = document.cookie.split('=');

  //|| cookies[1] == ''
  if (!isLoggedIn) {
    router.navigate(['/login']);
    return false;
  }

  return true;
};
