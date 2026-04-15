export interface Surface {
  SchemaID: string;
  SwapchainFormat: number;
  SwapchainExtentWidth: number;
  SwapchainExtentHeight: number;
  PresentModeCount: number;
  SwapChainPresentMode: number[];
  MinImageCount: number;
  ImageFormat: number;
  ImageColorSpace: number;
  ImageExtentWidth: number;
  ImageExtentHeight: number;
  ImageArrayLayers: number;
  Image: number;
  ImageSharingMode: number;
  PreTransform: number;
  CompositeAlpha: number;
  ImagePresentMode: number;
  Clipped: boolean;
  ViewType: number;
  Format: number;
  R: number;
  G: number;
  B: number;
  A: number;
  AspectMask: number;
  BaseMipLevel: number;
  LevelCount: number;
  BaseArrayLayer: number;
  LayerCount: number;
  Comments: string;
}

export interface SurfaceExtended extends Surface {
  SurfaceID: string;
  CreatedDate: string;
}
