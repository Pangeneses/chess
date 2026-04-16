import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { CMDBufferService } from 'src/app/service/backBufferServices/cmdBufferService/cmd.buffer.service';
import { CMDBuffer } from 'src/app/types/backBufferTypes/cmdBufferType/cmd.buffer.type';

@Component({
  selector: 'app-page-cmd-buffer',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, NumericComponent, DividerComponent, TextComponent],
  templateUrl: './cmd.buffer.page.html',
  styleUrls: ['./cmd.buffer.page.scss'],
})
export class CMDBufferPage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  constructor(
    public cmdBufferService: CMDBufferService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = cmdBufferService.buildForm();
  }

  ngAfterViewInit(): void {
    this.cmdBufferService.cmdBuffers$.subscribe((cmdBuffers) => {
      if (cmdBuffers.length === 0) return;
      const cmdBuffer = this.cmdBufferService.current();
      this.form = this.cmdBufferService.buildForm(cmdBuffer);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.cmdBufferService.count - 1) return;
    this.cmdBufferService.setIndex(index);
    const cmdBuffer = this.cmdBufferService.current();
    this.form = this.cmdBufferService.buildForm(cmdBuffer);
  }

  onNew() {
    const blank: CMDBuffer = {
      SchemaID: this.cmdBufferService.schemaID,
      CommandQueueFamilyIndex: 0,
      CommandQueueFlags: 0,
      CommandBufferLevel: 0,
      CommandBufferCount: 0,
      Comments: '',
    };
    this.cmdBufferService.create(blank).subscribe(() => {
      const cmdBuffer = this.cmdBufferService.current();
      this.form = this.cmdBufferService.buildForm(cmdBuffer);
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('CMDBufferID')?.value;
    if (!id) return;
    this.cmdBufferService.patch(id, this.form.value).subscribe();
  }
}
