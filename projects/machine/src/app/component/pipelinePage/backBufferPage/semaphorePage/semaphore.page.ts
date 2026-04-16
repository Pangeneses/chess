import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { SemaphoreService } from 'src/app/service/backBufferServices/semaphoreService/semaphore.service';
import { Semaphore } from 'src/app/types/backBufferTypes/semaphoreType/semaphore.type';

@Component({
  selector: 'app-page-semaphore',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, LabelComponent, NumericComponent, DividerComponent, TextComponent],
  templateUrl: './semaphore.page.html',
  styleUrls: ['./semaphore.page.scss'],
})
export class SemaphorePage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  constructor(
    public semaphoreService: SemaphoreService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = semaphoreService.buildForm();
  }

  ngAfterViewInit(): void {
    this.semaphoreService.semaphores$.subscribe((semaphores) => {
      if (semaphores.length === 0) return;
      const semaphore = this.semaphoreService.current();
      this.form = this.semaphoreService.buildForm(semaphore);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.semaphoreService.count - 1) return;
    this.semaphoreService.setIndex(index);
    const semaphore = this.semaphoreService.current();
    this.form = this.semaphoreService.buildForm(semaphore);
  }

  onNew() {
    const blank: Semaphore = {
      SchemaID: this.semaphoreService.schemaID,
      SemaphoreCreateInfoFlags: 0,
      FenceCreateInfoFlags: 0,
      Comments: '',
    };
    this.semaphoreService.create(blank).subscribe(() => {
      const semaphore = this.semaphoreService.current();
      this.form = this.semaphoreService.buildForm(semaphore);
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('SemaphoreID')?.value;
    if (!id) return;
    this.semaphoreService.patch(id, this.form.value).subscribe();
  }
}
