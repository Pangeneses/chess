import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.scss'],
})
export class EmailComponent {

  @Output() emitFind = new EventEmitter<void>();

  @Input() ImpFind = false;

  @Input() label = '';
  @Input() txt = '';

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onFind(): void {
    if (this.isValid) {
      this.emitFind.emit();
    }
  }

  onInput(event: any): void {
    this.txt = event.target.value.trim();
    this.isValid = this.validateEmail(this.txt);
  }

  private validateEmail(v: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
}

