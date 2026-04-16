import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { QueueService } from 'src/app/service/backBufferServices/queueService/queue.service';
import { Queue } from 'src/app/types/backBufferTypes/queueType/queue.type';

@Component({
  selector: 'app-page-queue',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, IndexerComponent, NumericComponent, DividerComponent, TextComponent],
  templateUrl: './queue.page.html',
  styleUrls: ['./queue.page.scss'],
})
export class QueuePage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  familyProperties: number[] = [];
  queueCreateInfoList: number[] = [];
  queueCreateInfoListPriorities: Map<number, number[]> = new Map();

  constructor(
    public queueService: QueueService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = queueService.buildForm();
  }

  ngAfterViewInit(): void {
    this.queueService.queues$.subscribe((queues) => {
      if (queues.length === 0) return;
      const queue = this.queueService.current();
      this.form = this.queueService.buildForm(queue);

      this.familyProperties = Array.from({ length: queue?.FamilyCount ?? 0 }, (_, i) => i);

      this.queueCreateInfoList = Array.from({ length: queue?.CreateInfoCount ?? 0 }, (_, i) => i);

      queue?.QueueCreateInfo?.forEach((info, i) => {
        this.queueCreateInfoListPriorities.set(
          i,
          Array.from({ length: info.PriorityCount ?? 0 }, (_, j) => j),
        );
      });
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.queueService.count - 1) return;
    this.queueService.setIndex(index);
    const queue = this.queueService.current();
    this.form = this.queueService.buildForm(queue);

    this.familyProperties = Array.from({ length: queue?.FamilyCount ?? 0 }, (_, i) => i);

    this.queueCreateInfoList = Array.from({ length: queue?.CreateInfoCount ?? 0 }, (_, i) => i);

    this.queueCreateInfoListPriorities.clear();
    queue?.QueueCreateInfo?.forEach((info, i) => {
      this.queueCreateInfoListPriorities.set(
        i,
        Array.from({ length: info.PriorityCount ?? 0 }, (_, j) => j),
      );
    });
  }

  onNew() {
    const blank: Queue = {
      SchemaID: this.queueService.schemaID,
      GraphicsFamily: 0,
      ComputeFamily: 0,
      TransferFamily: 0,
      PresentFamily: 0,
      FamilyCount: 0,
      QueueFamilyProperties: [],
      CreateInfoCount: 0,
      QueueCreateInfo: [],
      Comments: '',
    };
    this.queueService.create(blank).subscribe(() => {
      const queue = this.queueService.current();
      this.form = this.queueService.buildForm(queue);
      this.familyProperties = [];
      this.queueCreateInfoList = [];
      this.queueCreateInfoListPriorities.clear();
    });
  }

  onFamilyCount(count: any) {
    this.familyProperties = Array.from({ length: count }, (_, i) => i);
    this.form.get('FamilyCount')?.setValue(count);
    const id = this.form.get('QueueID')?.value;
    if (!id) return;
    this.queueService.patch(id, this.form.value).subscribe();
  }

  onCreateInfoCount(count: any) {
    this.queueCreateInfoList = Array.from({ length: count }, (_, i) => i);
    this.form.get('CreateInfoCount')?.setValue(count);
    const id = this.form.get('QueueID')?.value;
    if (!id) return;
    this.queueService.patch(id, this.form.value).subscribe();
  }

  onPriorityCount(createInfoIndex: any, count: any) {
    this.queueCreateInfoListPriorities.set(
      createInfoIndex,
      Array.from({ length: count }, (_, i) => i),
    );
    const createInfo = this.form.get('QueueCreateInfo')?.value;
    if (createInfo?.[createInfoIndex]) {
      createInfo[createInfoIndex].PriorityCount = count;
      this.form.get('QueueCreateInfo')?.setValue(createInfo);
    }
    const id = this.form.get('QueueID')?.value;
    if (!id) return;
    this.queueService.patch(id, this.form.value).subscribe();
  }

  getPriorities(createInfoIndex: number): number[] {
    return this.queueCreateInfoListPriorities.get(createInfoIndex) ?? [];
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('QueueID')?.value;
    if (!id) return;
    this.queueService.patch(id, this.form.value).subscribe();
  }
}
