import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { RefIDComponent } from '@geia/component/visualComponents/refidComponent/refid.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

import { BackBufferService } from '../../../service/backBufferServices/backBufferService/back.buffer.service';
import { BackBuffer } from '../../../types/backBufferTypes/backBufferType/back.buffer.type';

@Component({
  selector: 'app-page-back-buffer',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, RefIDComponent, MMMComponent, DividerComponent, TextComponent],
  templateUrl: './back.buffer.page.html',
  styleUrls: ['./back.buffer.page.scss'],
})
export class BackBufferPage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  constructor(
    public backBufferService: BackBufferService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = backBufferService.buildForm();
  }

  ngAfterViewInit(): void {
    this.backBufferService.pipelines$.subscribe((pipelines) => {
      if (pipelines.length === 0) return;
      const pipeline = this.backBufferService.current();
      this.form = this.backBufferService.buildForm(pipeline);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.backBufferService.count - 1) return;
    this.backBufferService.setIndex(index);
    const pipeline = this.backBufferService.current();
    this.form = this.backBufferService.buildForm(pipeline);
  }

  onNew() {
    const blank: BackBuffer = {
      SchemaID:        'FD2C6EC363E1407297618595122576B9',
      MMM:             '',
      InstanceRefID:   '',
      SurfaceRefID:    '',
      DeviceRefID:     '',
      QueueRefID:      '',
      CMDBufferRefID:  '',
      SemaphoreRefID:  '',
      BufferRefID:     '',
      BarrierRefID:    '',
      MemoryRefID:     '',
      AllocationRefID: '',
      ManPages:        '',
      Comments:        '',
    };
    this.backBufferService.create(blank).subscribe(() => {
      const pipeline = this.backBufferService.current();
      this.form = this.backBufferService.buildForm(pipeline);
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('BackbufferID')?.value;
    if (!id) return;
    this.backBufferService.patch(id, this.form.value).subscribe();
  }

  onSetRef(field: string, id: string) {
    this.form.get(field)?.setValue(id);
    const backbufferID = this.form.get('BackbufferID')?.value;
    if (!backbufferID) return;
    this.backBufferService.patch(backbufferID, this.form.value).subscribe();
  }
}
