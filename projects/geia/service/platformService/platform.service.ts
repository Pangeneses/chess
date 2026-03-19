import { Injectable, Inject, InjectionToken } from '@angular/core';

export const PLATFORM_TOKEN = new InjectionToken<string>('PLATFORM');

@Injectable({ providedIn: 'root' })
export class PlatformService {
  readonly platform: string;

  constructor(@Inject(PLATFORM_TOKEN) platform: string) {
    this.platform = platform;
  }
}