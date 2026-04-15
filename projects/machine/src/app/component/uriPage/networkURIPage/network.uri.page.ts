import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-network.uri',
  imports: [CommonModule, ReactiveFormsModule, DividerComponent, TextComponent],
  templateUrl: './network.uri.page.html',
  styleUrls: ['./network.uri.page.scss'],
})
export class NetworkURIPage {
  form: FormGroup = new FormGroup({});

  constructor() {}

  onUpdate() {}
}
