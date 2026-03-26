import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-postgres-uri',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './postgres.uri.component.html',
  styleUrls: ['./postgres.uri.component.scss'],
})
export class PostgresURIPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}