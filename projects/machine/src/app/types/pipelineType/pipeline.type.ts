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
  BackbufferIDs: string[];
  StageIDs: string[];
  ShaderIDs: string[];
  InputIDs: string[];
  OutputIDs: string[];
  DescriptorIDs: string[];
  RenderTargetIDs: string[];
  ManPages: string;
  Comments: string;
}

export interface PipelineExtended extends Pipeline {
  PipelineID: string;
  CreatedDate: string;
}