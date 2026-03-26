import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-component-postgres',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './postgres.component.html',
  styleUrls: ['./postgres.component.scss'],
})
export class PostgresURIPageComponent {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}