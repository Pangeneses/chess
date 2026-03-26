import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-network.uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './network.uri.component.html',
  styleUrls: ['./network.uri.component.scss'],
})
export class NetworkURIPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}