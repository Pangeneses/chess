import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { GfxBufferService } from 'src/app/service/backBufferServices/gfxBufferService/gfx.buffer.service';
import { GfxBuffer } from 'src/app/types/backBufferTypes/gfxBufferType/gfx.buffer.type';

@Component({
  selector: 'app-page-gfx-buffer',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, NumericComponent, IndexerComponent, DividerComponent, TextComponent],
  templateUrl: './gfx.buffer.page.html',
  styleUrls: ['./gfx.buffer.page.scss'],
})
export class GfxBufferPage implements OnInit {
  form: FormGroup = new FormGroup({});

  memoryTypeCount: number[] = [];
  memoryHeapCount: number[] = [];

  constructor(
    public gfxBufferService: GfxBufferService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = gfxBufferService.buildForm();
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.gfxBufferService.gfxBuffers$.subscribe((gfxBuffers) => {
      if (gfxBuffers.length === 0) return;
      const gfxBuffer = this.gfxBufferService.current();
      this.form = this.gfxBufferService.buildForm(gfxBuffer);

      this.memoryTypeCount = Array.from({ length: gfxBuffer?.PhysDeviceMemoryTypeCount ?? 0 }, (_, i) => i);
      this.memoryHeapCount = Array.from({ length: gfxBuffer?.PhysDeviceMemoryHeapCount ?? 0 }, (_, i) => i);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.gfxBufferService.count - 1) return;
    this.gfxBufferService.setIndex(index);
    const gfxBuffer = this.gfxBufferService.current();
    this.form = this.gfxBufferService.buildForm(gfxBuffer);

    this.memoryTypeCount = Array.from({ length: gfxBuffer?.PhysDeviceMemoryTypeCount ?? 0 }, (_, i) => i);
    this.memoryHeapCount = Array.from({ length: gfxBuffer?.PhysDeviceMemoryHeapCount ?? 0 }, (_, i) => i);
  }

  onNew() {
    const blank: GfxBuffer = {
      SchemaID: this.gfxBufferService.schemaID,
      Size: 0,
      Usage: 0,
      SharingMode: 0,
      QueueFamilyIndices: 0,
      MemorySize: 0,
      MemoryAlignment: 0,
      MemoryTypBits: 0,
      AllocationSize: 0,
      AllocationMemoryTypeIndex: 0,
      PhysDeviceMemoryTypeCount: 0,
      PhysDeviceMemoryType: [],
      PhysDeviceMemoryHeapCount: 0,
      PhysDeviceMemoryHeap: [],
      DeviceSize: 0,
      Comments: '',
    };
    this.gfxBufferService.create(blank).subscribe(() => {
      const gfxBuffer = this.gfxBufferService.current();
      this.form = this.gfxBufferService.buildForm(gfxBuffer);
      this.memoryTypeCount = [];
      this.memoryHeapCount = [];
    });
  }

  onMemoryTypeCount(count: any) {
    this.memoryTypeCount = Array.from({ length: count }, (_, i) => i);
    this.form.get('PhysDeviceMemoryTypeCount')?.setValue(count);
    const id = this.form.get('GfxBufferID')?.value;
    if (!id) return;
    this.gfxBufferService.patch(id, this.form.value).subscribe();
  }

  onMemoryHeapCount(count: any) {
    this.memoryHeapCount = Array.from({ length: count }, (_, i) => i);
    this.form.get('PhysDeviceMemoryHeapCount')?.setValue(count);
    const id = this.form.get('GfxBufferID')?.value;
    if (!id) return;
    this.gfxBufferService.patch(id, this.form.value).subscribe();
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('GfxBufferID')?.value;
    if (!id) return;
    this.gfxBufferService.patch(id, this.form.value).subscribe();
  }
}
