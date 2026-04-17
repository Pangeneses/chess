import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { BooleanComponent } from '@geia/component/visualComponents/booleanComponent/boolean.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { LabelComponent } from '@geia/component/visualComponents/labelComponent/label.component';
import { ListComponent } from '@geia/component/visualComponents/listComponent/list.component';
import { NumericComponent } from '@geia/component/visualComponents/numericComponent/numeric.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';
import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';

import { DeviceService } from 'src/app/service/backBufferServices/deviceService/device.service';
import { Device } from 'src/app/types/backBufferTypes/deviceType/device.type';

@Component({
  selector: 'app-page-device',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    BlockComponent,
    LabelComponent,
    ListComponent,
    NumericComponent,
    BooleanComponent,
    DividerComponent,
    TextComponent,
  ],
  templateUrl: './device.page.html',
  styleUrls: ['./device.page.scss'],
})
export class DevicePage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  constructor(
    public deviceService: DeviceService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = deviceService.buildForm();
  }

  ngAfterViewInit(): void {
    this.deviceService.devices$.subscribe((devices) => {
      if (devices.length === 0) return;
      const device = this.deviceService.current();
      this.form = this.deviceService.buildForm(device);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.deviceService.count - 1) return;
    this.deviceService.setIndex(index);
    const device = this.deviceService.current();
    this.form = this.deviceService.buildForm(device);
  }

  onNew() {
    const blank: Device = {
      SchemaID: this.deviceService.schemaID,
      DeviceID: '',
      VendorID: '',
      RobustBufferAccess: false,
      FullDrawIndexUint32: false,
      ImageCubeArray: false,
      IndependentBlend: false,
      GeometryShader: false,
      TessellationShader: false,
      SampleRateShading: false,
      DualSrcBlend: false,
      LogicOp: false,
      MultiDrawIndirect: false,
      DrawIndirectFirstInstance: false,
      DepthClamp: false,
      DepthBiasClamp: false,
      FillModeNonSolid: false,
      DepthBounds: false,
      WideLines: false,
      LargPoints: false,
      AlphaToOne: false,
      MultiViewport: false,
      SamplerAnisotropy: false,
      TextureCompressionETC2: false,
      TextureCompressionASTCLDR: false,
      TextureCompressionBC: false,
      OcclusionQueryPrecise: false,
      PipelineStatisticsQuery: false,
      ShaderFloat64: false,
      ShaderInt64: false,
      ShaderInt16: false,
      EnabledLayerNames: false,
      EnabledExtensionNames: false,
      MaxImageDimension2D: 0,
      MaxImageDimension3D: 0,
      MaxImageDimensionCube: 0,
      MaxImageArrayLayers: 0,
      MaxUniformBufferRange: 0,
      MaxStorageBufferRange: 0,
      MaxPushConstantsSize: 0,
      MaxMemoryAllocationCount: 0,
      MaxSamplerAllocationCount: 0,
      MaxBoundDescriptorSets: 0,
      MaxPerStageDescriptorUniformBuffers: 0,
      MaxPerStageDescriptorStorageBuffers: 0,
      MaxPerStageDescriptorSampledImages: 0,
      MaxPerStageDescriptorStorageImages: 0,
      MaxPerStageResources: 0,
      MaxVertexInputAttributes: 0,
      MaxVertexInputBindings: 0,
      MaxVertexInputAttributeOffset: 0,
      MaxVertexInputBindingStride: 0,
      MaxVertexOutputComponents: 0,
      MaxFragmentInputComponents: 0,
      MaxFragmentOutputAttachments: 0,
      MaxComputeSharedMemorySize: 0,
      MaxComputeWorkGroupCount: 0,
      MaxComputeWorkGroupInvocations: 0,
      MaxComputeWorkGroupSize: 0,
      MaxDrawIndexedIndexValue: 0,
      MaxDrawIndirectCount: 0,
      MaxSamplerLodBias: 0,
      MaxSamplerAnisotropy: 0,
      MaxViewports: 0,
      MaxViewportDimensions: 0,
      MinUniformBufferOffsetAlignment: 0,
      MinStorageBufferOffsetAlignment: 0,
      FramebufferColorSampleCounts: 0,
      FramebufferDepthSampleCounts: 0,
      TimestampPeriod: 0,
      Comments: '',
    };
    this.deviceService.create(blank).subscribe(() => {
      const device = this.deviceService.current();
      this.form = this.deviceService.buildForm(device);
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('DeviceID')?.value;
    if (!id) return;
    this.deviceService.patch(id, this.form.value).subscribe();
  }
}
