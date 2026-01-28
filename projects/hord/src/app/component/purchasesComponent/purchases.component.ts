import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-purchases',
  imports: [],
  templateUrl: './purchases.component.html',
  styleUrl: './purchases.component.scss',
})
export class PurchasesComponent implements OnInit {
  ngOnInit(): void { }

  constructor() { }

  @Output() notify = new EventEmitter<void>();

  onClose() {
    this.notify.emit();
  }
}
