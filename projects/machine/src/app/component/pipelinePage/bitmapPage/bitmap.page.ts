import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

@Component({
  selector: 'app-page-bitmap',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IndexerComponent,
    ChronoComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './bitmap.page.html',
  styleUrls: ['./bitmap.page.scss'],
})
export class BitmapPage {
  form = new FormGroup({});

  constructor() {}

  onUpdate() {}
}