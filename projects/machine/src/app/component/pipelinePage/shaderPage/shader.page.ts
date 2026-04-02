import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-shader',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './shader.page.html',
  styleUrls: ['./shader.page.scss'],
})
export class ShaderPage {
  form = new FormGroup({});

  stageType: string[] = ['vertex', 'fragment', 'compute', 'mesh', 'task', 'raygen', 'miss', 'closesthit', 'anyhit', 'intersection', 'callable'];

  sourceType: string[] = ["hlsl", "glsl", "wgsl"]

  specializationCount = 0;

  constructor() {}

  onUpdate() {}
}
