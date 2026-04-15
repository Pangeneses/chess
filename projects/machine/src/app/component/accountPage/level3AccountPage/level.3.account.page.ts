import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-level-3-account',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './level.3.account.page.html',
  styleUrls: ['./level.3.account.page.scss'],
})
export class Level3AccountPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
