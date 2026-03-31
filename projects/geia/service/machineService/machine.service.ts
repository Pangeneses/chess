import { Injectable } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class MachineService {
  private ready = false;
  private pendingUrl: string | null = null;

  markReady() { this.ready = true; }
  isReady(): boolean { return this.ready; }
  reset() { this.ready = false; }

  setPendingUrl(url: string) { this.pendingUrl = url; }
  getPendingUrl(): string | null { return 'https://cobalt.pangeneses.com/machine/pages/enterprise'; }
  clearPendingUrl() { this.pendingUrl = null; }
}