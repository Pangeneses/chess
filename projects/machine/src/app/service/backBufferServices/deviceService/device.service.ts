import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { environment } from '@geia/environments/environment';

import { Device, DeviceExtended } from '../../../types/backBufferTypes/deviceType/device.type';

@Injectable({ providedIn: 'root' })
export class DeviceService {
  readonly API = environment.endpoints.sapphire.baseV1 + '/device';

  private subject = new BehaviorSubject<DeviceExtended[]>([]);
  readonly devices$ = this.subject.asObservable();

  schemaID = '';

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.fetch().subscribe(() => {
      if (this.subject.value.length === 0) {
        const blank: Device = this.normalize({});
        this.create(blank).subscribe();
      }
    });
  }

  buildForm(device?: DeviceExtended): FormGroup {
    return this.fb.group({
      SchemaID:                             [this.schemaID],
      DeviceID:                             [device?.DeviceID ?? ''],
      VendorID:                             [device?.VendorID ?? ''],
      RobustBufferAccess:                   [device?.RobustBufferAccess ?? false],
      FullDrawIndexUint32:                  [device?.FullDrawIndexUint32 ?? false],
      ImageCubeArray:                       [device?.ImageCubeArray ?? false],
      IndependentBlend:                     [device?.IndependentBlend ?? false],
      GeometryShader:                       [device?.GeometryShader ?? false],
      TessellationShader:                   [device?.TessellationShader ?? false],
      SampleRateShading:                    [device?.SampleRateShading ?? false],
      DualSrcBlend:                         [device?.DualSrcBlend ?? false],
      LogicOp:                              [device?.LogicOp ?? false],
      MultiDrawIndirect:                    [device?.MultiDrawIndirect ?? false],
      DrawIndirectFirstInstance:            [device?.DrawIndirectFirstInstance ?? false],
      DepthClamp:                           [device?.DepthClamp ?? false],
      DepthBiasClamp:                       [device?.DepthBiasClamp ?? false],
      FillModeNonSolid:                     [device?.FillModeNonSolid ?? false],
      DepthBounds:                          [device?.DepthBounds ?? false],
      WideLines:                            [device?.WideLines ?? false],
      LargPoints:                           [device?.LargPoints ?? false],
      AlphaToOne:                           [device?.AlphaToOne ?? false],
      MultiViewport:                        [device?.MultiViewport ?? false],
      SamplerAnisotropy:                    [device?.SamplerAnisotropy ?? false],
      TextureCompressionETC2:               [device?.TextureCompressionETC2 ?? false],
      TextureCompressionASTCLDR:            [device?.TextureCompressionASTCLDR ?? false],
      TextureCompressionBC:                 [device?.TextureCompressionBC ?? false],
      OcclusionQueryPrecise:                [device?.OcclusionQueryPrecise ?? false],
      PipelineStatisticsQuery:              [device?.PipelineStatisticsQuery ?? false],
      ShaderFloat64:                        [device?.ShaderFloat64 ?? false],
      ShaderInt64:                          [device?.ShaderInt64 ?? false],
      ShaderInt16:                          [device?.ShaderInt16 ?? false],
      EnabledLayerNames:                    [device?.EnabledLayerNames ?? false],
      EnabledExtensionNames:                [device?.EnabledExtensionNames ?? false],
      MaxImageDimension2D:                  [device?.MaxImageDimension2D ?? 0],
      MaxImageDimension3D:                  [device?.MaxImageDimension3D ?? 0],
      MaxImageDimensionCube:                [device?.MaxImageDimensionCube ?? 0],
      MaxImageArrayLayers:                  [device?.MaxImageArrayLayers ?? 0],
      MaxUniformBufferRange:                [device?.MaxUniformBufferRange ?? 0],
      MaxStorageBufferRange:                [device?.MaxStorageBufferRange ?? 0],
      MaxPushConstantsSize:                 [device?.MaxPushConstantsSize ?? 0],
      MaxMemoryAllocationCount:             [device?.MaxMemoryAllocationCount ?? 0],
      MaxSamplerAllocationCount:            [device?.MaxSamplerAllocationCount ?? 0],
      MaxBoundDescriptorSets:               [device?.MaxBoundDescriptorSets ?? 0],
      MaxPerStageDescriptorUniformBuffers:  [device?.MaxPerStageDescriptorUniformBuffers ?? 0],
      MaxPerStageDescriptorStorageBuffers:  [device?.MaxPerStageDescriptorStorageBuffers ?? 0],
      MaxPerStageDescriptorSampledImages:   [device?.MaxPerStageDescriptorSampledImages ?? 0],
      MaxPerStageDescriptorStorageImages:   [device?.MaxPerStageDescriptorStorageImages ?? 0],
      MaxPerStageResources:                 [device?.MaxPerStageResources ?? 0],
      MaxVertexInputAttributes:             [device?.MaxVertexInputAttributes ?? 0],
      MaxVertexInputBindings:               [device?.MaxVertexInputBindings ?? 0],
      MaxVertexInputAttributeOffset:        [device?.MaxVertexInputAttributeOffset ?? 0],
      MaxVertexInputBindingStride:          [device?.MaxVertexInputBindingStride ?? 0],
      MaxVertexOutputComponents:            [device?.MaxVertexOutputComponents ?? 0],
      MaxFragmentInputComponents:           [device?.MaxFragmentInputComponents ?? 0],
      MaxFragmentOutputAttachments:         [device?.MaxFragmentOutputAttachments ?? 0],
      MaxComputeSharedMemorySize:           [device?.MaxComputeSharedMemorySize ?? 0],
      MaxComputeWorkGroupCount:             [device?.MaxComputeWorkGroupCount ?? 0],
      MaxComputeWorkGroupInvocations:       [device?.MaxComputeWorkGroupInvocations ?? 0],
      MaxComputeWorkGroupSize:              [device?.MaxComputeWorkGroupSize ?? 0],
      MaxDrawIndexedIndexValue:             [device?.MaxDrawIndexedIndexValue ?? 0],
      MaxDrawIndirectCount:                 [device?.MaxDrawIndirectCount ?? 0],
      MaxSamplerLodBias:                    [device?.MaxSamplerLodBias ?? 0],
      MaxSamplerAnisotropy:                 [device?.MaxSamplerAnisotropy ?? 0],
      MaxViewports:                         [device?.MaxViewports ?? 0],
      MaxViewportDimensions:                [device?.MaxViewportDimensions ?? 0],
      MinUniformBufferOffsetAlignment:      [device?.MinUniformBufferOffsetAlignment ?? 0],
      MinStorageBufferOffsetAlignment:      [device?.MinStorageBufferOffsetAlignment ?? 0],
      FramebufferColorSampleCounts:         [device?.FramebufferColorSampleCounts ?? 0],
      FramebufferDepthSampleCounts:         [device?.FramebufferDepthSampleCounts ?? 0],
      TimestampPeriod:                      [device?.TimestampPeriod ?? 0],
      Comments:                             [device?.Comments ?? ''],
      CreatedDate:                          [device?.CreatedDate ?? ''],
    });
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalize = (data: any): DeviceExtended => ({
    SchemaID:                             this.schemaID,
    DeviceID:                             data.DeviceID ?? data._id ?? '',
    VendorID:                             data.VendorID ?? '',
    RobustBufferAccess:                   data.RobustBufferAccess ?? false,
    FullDrawIndexUint32:                  data.FullDrawIndexUint32 ?? false,
    ImageCubeArray:                       data.ImageCubeArray ?? false,
    IndependentBlend:                     data.IndependentBlend ?? false,
    GeometryShader:                       data.GeometryShader ?? false,
    TessellationShader:                   data.TessellationShader ?? false,
    SampleRateShading:                    data.SampleRateShading ?? false,
    DualSrcBlend:                         data.DualSrcBlend ?? false,
    LogicOp:                              data.LogicOp ?? false,
    MultiDrawIndirect:                    data.MultiDrawIndirect ?? false,
    DrawIndirectFirstInstance:            data.DrawIndirectFirstInstance ?? false,
    DepthClamp:                           data.DepthClamp ?? false,
    DepthBiasClamp:                       data.DepthBiasClamp ?? false,
    FillModeNonSolid:                     data.FillModeNonSolid ?? false,
    DepthBounds:                          data.DepthBounds ?? false,
    WideLines:                            data.WideLines ?? false,
    LargPoints:                           data.LargPoints ?? false,
    AlphaToOne:                           data.AlphaToOne ?? false,
    MultiViewport:                        data.MultiViewport ?? false,
    SamplerAnisotropy:                    data.SamplerAnisotropy ?? false,
    TextureCompressionETC2:               data.TextureCompressionETC2 ?? false,
    TextureCompressionASTCLDR:            data.TextureCompressionASTCLDR ?? false,
    TextureCompressionBC:                 data.TextureCompressionBC ?? false,
    OcclusionQueryPrecise:                data.OcclusionQueryPrecise ?? false,
    PipelineStatisticsQuery:              data.PipelineStatisticsQuery ?? false,
    ShaderFloat64:                        data.ShaderFloat64 ?? false,
    ShaderInt64:                          data.ShaderInt64 ?? false,
    ShaderInt16:                          data.ShaderInt16 ?? false,
    EnabledLayerNames:                    data.EnabledLayerNames ?? false,
    EnabledExtensionNames:                data.EnabledExtensionNames ?? false,
    MaxImageDimension2D:                  data.MaxImageDimension2D ?? 0,
    MaxImageDimension3D:                  data.MaxImageDimension3D ?? 0,
    MaxImageDimensionCube:                data.MaxImageDimensionCube ?? 0,
    MaxImageArrayLayers:                  data.MaxImageArrayLayers ?? 0,
    MaxUniformBufferRange:                data.MaxUniformBufferRange ?? 0,
    MaxStorageBufferRange:                data.MaxStorageBufferRange ?? 0,
    MaxPushConstantsSize:                 data.MaxPushConstantsSize ?? 0,
    MaxMemoryAllocationCount:             data.MaxMemoryAllocationCount ?? 0,
    MaxSamplerAllocationCount:            data.MaxSamplerAllocationCount ?? 0,
    MaxBoundDescriptorSets:               data.MaxBoundDescriptorSets ?? 0,
    MaxPerStageDescriptorUniformBuffers:  data.MaxPerStageDescriptorUniformBuffers ?? 0,
    MaxPerStageDescriptorStorageBuffers:  data.MaxPerStageDescriptorStorageBuffers ?? 0,
    MaxPerStageDescriptorSampledImages:   data.MaxPerStageDescriptorSampledImages ?? 0,
    MaxPerStageDescriptorStorageImages:   data.MaxPerStageDescriptorStorageImages ?? 0,
    MaxPerStageResources:                 data.MaxPerStageResources ?? 0,
    MaxVertexInputAttributes:             data.MaxVertexInputAttributes ?? 0,
    MaxVertexInputBindings:               data.MaxVertexInputBindings ?? 0,
    MaxVertexInputAttributeOffset:        data.MaxVertexInputAttributeOffset ?? 0,
    MaxVertexInputBindingStride:          data.MaxVertexInputBindingStride ?? 0,
    MaxVertexOutputComponents:            data.MaxVertexOutputComponents ?? 0,
    MaxFragmentInputComponents:           data.MaxFragmentInputComponents ?? 0,
    MaxFragmentOutputAttachments:         data.MaxFragmentOutputAttachments ?? 0,
    MaxComputeSharedMemorySize:           data.MaxComputeSharedMemorySize ?? 0,
    MaxComputeWorkGroupCount:             data.MaxComputeWorkGroupCount ?? 0,
    MaxComputeWorkGroupInvocations:       data.MaxComputeWorkGroupInvocations ?? 0,
    MaxComputeWorkGroupSize:              data.MaxComputeWorkGroupSize ?? 0,
    MaxDrawIndexedIndexValue:             data.MaxDrawIndexedIndexValue ?? 0,
    MaxDrawIndirectCount:                 data.MaxDrawIndirectCount ?? 0,
    MaxSamplerLodBias:                    data.MaxSamplerLodBias ?? 0,
    MaxSamplerAnisotropy:                 data.MaxSamplerAnisotropy ?? 0,
    MaxViewports:                         data.MaxViewports ?? 0,
    MaxViewportDimensions:                data.MaxViewportDimensions ?? 0,
    MinUniformBufferOffsetAlignment:      data.MinUniformBufferOffsetAlignment ?? 0,
    MinStorageBufferOffsetAlignment:      data.MinStorageBufferOffsetAlignment ?? 0,
    FramebufferColorSampleCounts:         data.FramebufferColorSampleCounts ?? 0,
    FramebufferDepthSampleCounts:         data.FramebufferDepthSampleCounts ?? 0,
    TimestampPeriod:                      data.TimestampPeriod ?? 0,
    Comments:                             data.Comments ?? '',
    CreatedDate:                          data.CreatedDate ?? new Date().toISOString(),
  });

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: DeviceExtended[]): void {
    const map = new Map<string, DeviceExtended>();
    [...this.subject.value, ...incoming].forEach((d) => {
      if (d.DeviceID) map.set(d.DeviceID, d);
    });
    const merged = [...map.values()].sort(
      (a, b) => new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime()
    );
    this.subject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD
  ------------------------------------------------------- */
  fetch(): Observable<DeviceExtended[]> {
    return this.http.get<any>(`${this.API}`).pipe(
      map((res) => (res.Devices ?? res) as any[]),
      map((arr) => arr.map(this.normalize)),
      tap((list) => this.merge(list)),
      catchError((err) => { console.error('Fetch devices error:', err); return of([]); })
    );
  }

  create(device: Device): Observable<DeviceExtended> {
    return this.http.post<any>(`${this.API}`, device).pipe(
      map((res) => this.normalize(res.Device ?? res)),
      tap((d) => {
        this.merge([d]);
        this.currentIndex = this.subject.value.length - 1;
      }),
      catchError((err) => { console.error('Create device error:', err); throw err; })
    );
  }

  getByID(id: string): Observable<DeviceExtended> {
    return this.http.get<any>(`${this.API}/${id}`).pipe(
      map((res) => this.normalize(res.Device ?? res)),
      tap((d) => this.merge([d])),
      catchError((err) => { console.error('Get device error:', err); throw err; })
    );
  }

  update(id: string, device: Device): Observable<DeviceExtended> {
    return this.http.put<any>(`${this.API}/${id}`, device).pipe(
      map((res) => this.normalize(res.Device ?? res)),
      tap((d) => this.merge([d])),
      catchError((err) => { console.error('Update device error:', err); throw err; })
    );
  }

  patch(id: string, updates: Partial<Device>): Observable<DeviceExtended> {
    return this.http.patch<any>(`${this.API}/${id}`, updates).pipe(
      map((res) => this.normalize(res.Device ?? res)),
      tap((d) => this.merge([d])),
      catchError((err) => { console.error('Patch device error:', err); throw err; })
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => {
        this.subject.next(this.subject.value.filter((d) => d.DeviceID !== id));
      }),
      catchError((err) => { console.error('Delete device error:', err); throw err; })
    );
  }

  /* -------------------------------------------------------
     Local State
  ------------------------------------------------------- */
  addToState(device: DeviceExtended): void { this.merge([device]); }

  removeFromState(id: string): void {
    this.subject.next(this.subject.value.filter((d) => d.DeviceID !== id));
  }

  updateInState(id: string, updates: Partial<DeviceExtended>): void {
    this.subject.next(this.subject.value.map((d) => d.DeviceID === id ? { ...d, ...updates } : d));
  }

  /* -------------------------------------------------------
     Indexer
  ------------------------------------------------------- */
  private currentIndex = 0;

  current(): DeviceExtended | undefined { return this.subject.value[this.currentIndex]; }

  next(): DeviceExtended | undefined {
    if (this.currentIndex < this.subject.value.length - 1) this.currentIndex++;
    return this.current();
  }

  previous(): DeviceExtended | undefined {
    if (this.currentIndex > 0) this.currentIndex--;
    return this.current();
  }

  setIndex(index: number): boolean {
    if (index < 0 || index > this.subject.value.length - 1) return false;
    this.currentIndex = index;
    return true;
  }

  seekTo(id: string): DeviceExtended | undefined {
    const index = this.subject.value.findIndex((d) => d.DeviceID === id);
    if (index !== -1) this.currentIndex = index;
    return this.current();
  }

  get count(): number { return this.subject.value.length; }
  get index(): number { return this.currentIndex; }
}