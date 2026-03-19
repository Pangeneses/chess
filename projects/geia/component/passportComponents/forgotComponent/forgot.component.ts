import { Component, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-component-forgot',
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
