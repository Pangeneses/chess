import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { MemoryService } from 'src/app/service/backBufferServices/memoryService/memory.service';
import { Memory } from 'src/app/types/backBufferTypes/memoryType/memory.type';

@Component({
  selector: 'app-page-memory',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, ListComponent, IndexerComponent, NumericComponent, DividerComponent, TextComponent],
  templateUrl: './memory.page.html',
  styleUrls: ['./memory.page.scss'],
})
export class MemoryPage implements OnInit {
  form: FormGroup = new FormGroup({});

  memoryTypeCount: number[] = [];
  memoryHeapCount: number[] = [];
  allocationIDs: number[] = [];
  allocationIDList: string[] = [];

  constructor(
    public memoryService: MemoryService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = memoryService.buildForm();
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.memoryService.memories$.subscribe((memories) => {
      if (memories.length === 0) return;
      const memory = this.memoryService.current();
      this.form = this.memoryService.buildForm(memory);

      this.memoryTypeCount = Array.from({ length: memory?.MemoryTypeCount ?? 0 }, (_, i) => i);
      this.memoryHeapCount = Array.from({ length: memory?.MemoryHeapCount ?? 0 }, (_, i) => i);
      this.allocationIDs = Array.from({ length: memory?.AllocationCount ?? 0 }, (_, i) => i);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.memoryService.count - 1) return;
    this.memoryService.setIndex(index);
    const memory = this.memoryService.current();
    this.form = this.memoryService.buildForm(memory);

    this.memoryTypeCount = Array.from({ length: memory?.MemoryTypeCount ?? 0 }, (_, i) => i);
    this.memoryHeapCount = Array.from({ length: memory?.MemoryHeapCount ?? 0 }, (_, i) => i);
    this.allocationIDs = Array.from({ length: memory?.AllocationCount ?? 0 }, (_, i) => i);
  }

  onNew() {
    const blank: Memory = {
      SchemaID: this.memoryService.schemaID,
      MemoryTypeCount: 0,
      MemoryTypes: [],
      MemoryHeapCount: 0,
      MemoryHeaps: [],
      TotalBudget: 0,
      AllocationCount: 0,
      AllocationIDs: [],
      Comments: '',
    };
    this.memoryService.create(blank).subscribe(() => {
      const memory = this.memoryService.current();
      this.form = this.memoryService.buildForm(memory);
      this.memoryTypeCount = [];
      this.memoryHeapCount = [];
      this.allocationIDs = [];
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('MemoryID')?.value;
    if (!id) return;
    this.memoryService.patch(id, this.form.value).subscribe();
  }

  onMemoryTypeCount(count: number) {
    this.memoryTypeCount = Array.from({ length: count }, (_, i) => i);
    this.form.get('MemoryTypeCount')?.setValue(count);
    const id = this.form.get('MemoryID')?.value;
    if (!id) return;
    this.memoryService.patch(id, this.form.value).subscribe();
  }

  onMemoryHeapCount(count: number) {
    this.memoryHeapCount = Array.from({ length: count }, (_, i) => i);
    this.form.get('MemoryHeapCount')?.setValue(count);
    const id = this.form.get('MemoryID')?.value;
    if (!id) return;
    this.memoryService.patch(id, this.form.value).subscribe();
  }

  onAllocationCount(count: number) {
    this.allocationIDs = Array.from({ length: count }, (_, i) => i);
    this.form.get('AllocationCount')?.setValue(count);
    const id = this.form.get('MemoryID')?.value;
    if (!id) return;
    this.memoryService.patch(id, this.form.value).subscribe();
  }
}
