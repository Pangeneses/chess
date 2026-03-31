import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, UrlTree } from '@angular/router';

import { MachineService } from '../service/machineService/machine.service';

@Injectable({ providedIn: 'root' })
export class ParentReadyGuard implements CanActivate {
  constructor(
    private machine: MachineService,
    private router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (this.machine.isReady()) {
      return true;
    }
    this.machine.setPendingUrl('https://cobalt.pangeneses.com/machine/pages/enterprise'); //route.url.join('/'));
    return this.router.parseUrl('/machine/pages');
  }
}
