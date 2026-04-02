import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-input',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './input.page.html',
  styleUrls: ['./input.page.scss'],
})
export class InputPage {
  form = new FormGroup({});

  inputStageType: string[] = ['vertex', 'mesh', 'none'];

  rateType: string[] = ['vertex', 'instance'];

  topology: string[] = ['triangles', 'triangle_strip', 'lines', 'line_strip', 'points', 'patches'];

  indexType: string[] = ["uint16", "uint32", "null"];

  attributeCount = 0;

  constructor() {}

  onUpdate() {}
}
