import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-frame-init',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './frame.init.page.html',
  styleUrls: ['./frame.init.page.scss'],
})
export class FrameInitPage {
  form = new FormGroup({});

  viewports: string[] = [];

  matrices: string[] = [];

  constructor() {}

  onViewportChange(event: any) {
    const value = event.target.value ?? '';

    this.viewports = value
      .split(',')
      .map((v: string) => v.trim())
      .filter((v: string) => v.length > 0);

    this.syncMatrices();
  }

  syncMatrices() {
    while (this.matrices.length < this.viewports.length) {
      this.matrices.push('1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1');
    }
    while (this.matrices.length > this.viewports.length) {
      this.matrices.pop();
    }
  }

  onUpdate() {
    // You now have:
    // this.viewports[]  → list of viewport names
    // this.matrices[]   → one matrix per viewport
    // this.form.value   → deltaT, renderFlags, comments, viewport string
  }
}
