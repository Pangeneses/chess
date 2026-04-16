import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { AllocationService } from 'src/app/service/backBufferServices/allocationService/allocation.service';
import { Allocation } from 'src/app/types/backBufferTypes/allocationType/allocation.type';

@Component({
  selector: 'app-page-allocation',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, ListComponent, NumericComponent, BooleanComponent, DividerComponent, TextComponent],
  templateUrl: './allocation.page.html',
  styleUrls: ['./allocation.page.scss'],
})
export class AllocationPage implements OnInit {
  form: FormGroup = new FormGroup({});

  deviceMemoryIDList: string[] = [];

  constructor(
    public allocationService: AllocationService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = allocationService.buildForm();
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.allocationService.allocations$.subscribe((allocations) => {
      if (allocations.length === 0) return;
      const allocation = this.allocationService.current();
      this.form = this.allocationService.buildForm(allocation);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.allocationService.count - 1) return;
    this.allocationService.setIndex(index);
    const allocation = this.allocationService.current();
    this.form = this.allocationService.buildForm(allocation);
  }

  onNew() {
    const blank: Allocation = {
      SchemaID: this.allocationService.schemaID,
      AllocationSize: 0,
      MemoryTypeIndex: 0,
      Size: 0,
      Alignment: 0,
      MemoryTypeBits: 0,
      DeviceMemoryID: '',
      MappedOffset: 0,
      MappedSize: 0,
      IsMapped: false,
      Comments: '',
    };
    this.allocationService.create(blank).subscribe(() => {
      const allocation = this.allocationService.current();
      this.form = this.allocationService.buildForm(allocation);
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('AllocationID')?.value;
    if (!id) return;
    this.allocationService.patch(id, this.form.value).subscribe();
  }
}
