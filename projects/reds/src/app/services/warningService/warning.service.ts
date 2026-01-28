import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-warning-dialog',
  template: `
    <div class="warning-backdrop">
      <div class="warning">
        <h2 class="warning-title">⚠ Warning</h2>

        <div class="warning-content">
          <p>{{ message }}</p>
        </div>

        <button class="warning-actions" (click)="onClose()">
          OK
        </button>
      </div>
    </div>
  `,
  styles: `
    .warning-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      z-index: 1000;
    }

    .warning {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 320px;
      height: 220px;
      background-color: #9683c5;
      border-radius: 6px;
    }

    .warning-title {
      margin-top: 16px;
      text-align: center;
      font-size: 22px;
      color: black;
    }

    .warning-content {
      margin: 24px;
      text-align: center;
      color: black;
    }

    .warning-actions {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      width: 120px;
      height: 36px;
      background-color: #544380;
      color: black;
      border: none;
      cursor: pointer;
    }
  `
})
export class WarningDialogComponent {
  @Input() message = '';
  @Output() closed = new EventEmitter<void>();

  onClose() {
    this.closed.emit();
  }
}
