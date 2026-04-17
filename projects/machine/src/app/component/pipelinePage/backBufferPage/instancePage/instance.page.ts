import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';

import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { InstanceService } from 'src/app/service/backBufferServices/instanceService/instance.service';
import { Instance } from 'src/app/types/backBufferTypes/instanceType/instance.type';

@Component({
  selector: 'app-page-instance',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, BlockComponent, IndexerComponent, NumericComponent, DividerComponent, TextComponent],
  templateUrl: './instance.page.html',
  styleUrls: ['./instance.page.scss'],
})
export class InstancePage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  EnabledLayerCount: number[] = [0];

  EnabledExtensionCount: number[] = [0];

  constructor(
    public instanceService: InstanceService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = instanceService.buildForm();
  }

  ngAfterViewInit(): void {
    this.instanceService.instances$.subscribe((instances) => {
      if (instances.length === 0) return;
      const instance = this.instanceService.current();
      this.form = this.instanceService.buildForm(instance);
      this.EnabledLayerCount = Array.from({ length: instance?.EnabledLayerCount ?? 0 }, (_, i) => i);
      this.EnabledExtensionCount = Array.from({ length: instance?.EnabledExtensionCount ?? 0 }, (_, i) => i);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.instanceService.count - 1) return;
    this.instanceService.setIndex(index);
    const instance = this.instanceService.current();
    this.form = this.instanceService.buildForm(instance);

    this.EnabledLayerCount = Array.from({ length: instance?.EnabledLayerCount ?? 0 }, (_, i) => i);

    this.EnabledExtensionCount = Array.from({ length: instance?.EnabledExtensionCount ?? 0 }, (_, i) => i);
  }

  onNew() {
    const blank: Instance = {
      SchemaID: 'F6333CF1E0BFCB510D55699C2F7BD0E4',
      ApplicationName: '',
      ApplicationVersion: '',
      EngineName: '',
      EngineVersion: '',
      ApiVersion: '',
      EnabledLayerCount: 0,
      EnabledLayerNames: [],
      EnabledExtensionCount: 0,
      EnabledExtensionNames: [],
      Comments: '',
    };
    this.instanceService.create(blank).subscribe(() => {
      const instance = this.instanceService.current();
      this.form = this.instanceService.buildForm(instance);
    });
  }

  onEnabledLayerCount(indexed: any) {
    this.EnabledLayerCount = Array.from({ length: indexed }, (_, i) => i);
    this.form.get('EnabledLayerCount')?.setValue(indexed);

    const id = this.form.get('InstanceID')?.value;
    if (!id) return;

    this.instanceService.patch(id, this.form.value).subscribe();
  }

  onEnabledExtensionCount(indexed: any) {
    this.EnabledExtensionCount = Array.from({ length: indexed }, (_, i) => i);
    this.form.get('EnabledExtensionCount')?.setValue(indexed);

    const id = this.form.get('InstanceID')?.value;
    if (!id) return;

    this.instanceService.patch(id, this.form.value).subscribe();
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('InstanceID')?.value;
    console.log("1");
    if (!id) return;
    console.log("2");
    this.instanceService.patch(id, this.form.value).subscribe();
  }
}
