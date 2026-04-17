export interface Pipeline {
  SchemaID: string;
  MMM: string;
  AccessLevel: number;
  Installed: string;
  Updated: string;
  Module: string;
  Server: string;
  Namespace: string;
  Enlisted: string;  
  ContactID: string;
  FirstName: string;
  LastName: string;
  BackbufferRefID: string[];
  StageRefID: string[];
  ShaderRefID: string[];
  InputRefID: string[];
  OutputRefID: string[];
  DescriptorRefID: string[];
  RenderTargetRefID: string[];
  ManPages: string;
  Comments: string;
}

export interface PipelineExtended extends Pipeline {
  PipelineID: string;
  CreatedDate: string;
}