import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';

import { authInterceptor } from '@geia/interceptors/auth.interceptor';
import { dbOriginInterceptor } from '@geia/interceptors/db-origin.interceptor';

import { PLATFORM_TOKEN } from '@geia/service/platformService/platform.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([dbOriginInterceptor('machine'), authInterceptor])),
    { provide: PLATFORM_TOKEN, useValue: 'machine' },
  ],
};
