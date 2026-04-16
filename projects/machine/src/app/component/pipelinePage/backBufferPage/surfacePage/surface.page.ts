import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { SurfaceService } from 'src/app/service/backBufferServices/surfaceService/surface.service';
import { Surface } from 'src/app/types/backBufferTypes/surfaceType/surface.type';

@Component({
  selector: 'app-page-surface',
  imports: [CommonModule, ReactiveFormsModule, UuidComponent, IDComponent, NumericComponent, IndexerComponent, LabelComponent, BooleanComponent, DividerComponent, TextComponent],
  templateUrl: './surface.page.html',
  styleUrls: ['./surface.page.scss'],
})
export class SurfacePage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  presentModes: number[] = [0];

  constructor(
    public surfaceService: SurfaceService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = surfaceService.buildForm();
  }

  ngAfterViewInit(): void {
    this.surfaceService.surfaces$.subscribe((surfaces) => {
      if (surfaces.length === 0) return;
      const surface = this.surfaceService.current();
      this.form = this.surfaceService.buildForm(surface);
      this.presentModes = Array.from({ length: surface?.PresentModeCount ?? 0 }, (_, i) => i);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.surfaceService.count - 1) return;
    this.surfaceService.setIndex(index);
    const surface = this.surfaceService.current();
    this.form = this.surfaceService.buildForm(surface);
  }

  onNew() {
    const blank: Surface = {
      SchemaID: this.surfaceService.schemaID,
      SwapchainFormat: 0,
      SwapchainExtentWidth: 0,
      SwapchainExtentHeight: 0,
      PresentModeCount: 0,
      SwapChainPresentMode: [],
      MinImageCount: 0,
      ImageFormat: 0,
      ImageColorSpace: 0,
      ImageExtentWidth: 0,
      ImageExtentHeight: 0,
      ImageArrayLayers: 0,
      Image: 0,
      ImageSharingMode: 0,
      PreTransform: 0,
      CompositeAlpha: 0,
      ImagePresentMode: 0,
      Clipped: false,
      ViewType: 0,
      Format: 0,
      R: 0,
      G: 0,
      B: 0,
      A: 0,
      AspectMask: 0,
      BaseMipLevel: 0,
      LevelCount: 0,
      BaseArrayLayer: 0,
      LayerCount: 0,
      Comments: '',
    };
    this.surfaceService.create(blank).subscribe(() => {
      const surface = this.surfaceService.current();
      this.form = this.surfaceService.buildForm(surface);
    });
  }

  onPresentModeCount(indexed: number) {
    this.presentModes = Array.from({ length: indexed }, (_, i) => i);
    this.form.get('PresentModes')?.setValue(indexed);

    const id = this.form.get('InstanceID')?.value;
    if (!id) return;

    this.surfaceService.patch(id, this.form.value).subscribe();
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('SurfaceID')?.value;
    if (!id) return;
    this.surfaceService.patch(id, this.form.value).subscribe();
  }
}
