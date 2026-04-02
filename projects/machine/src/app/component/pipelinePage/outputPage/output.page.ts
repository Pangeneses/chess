import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-output',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './output.page.html',
  styleUrls: ['./output.page.scss'],
})
export class OutputPage {
  form = new FormGroup({});

  outputStageTpye: string[] = ['raster', 'none'];

  depthAttachmentFormat: string[] = ['D16', 'D24S8', 'D32F', 'null'];

  comparisonOp: string[] = ['never', 'less', 'equal', 'lessOrEqual', 'greater', 'notEqual', 'greaterOrEqual', 'always'];

  colorAttachmentCount = 0;

  constructor() {}

  onUpdate() {}
}
