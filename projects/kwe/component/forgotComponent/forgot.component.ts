import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'lib-component-forgot',
  imports: [
    ],
  templateUrl: './forgot.component.html',
  styleUrl: './forgot.component.scss',
})
export class ForgotComponent {

  constructor(
  ) { }

  @ViewChild('emai')
  email!: ElementRef<HTMLInputElement>;

  onForgot() {
    
  }
  
}
