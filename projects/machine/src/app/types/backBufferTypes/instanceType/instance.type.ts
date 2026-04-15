export interface Instance {
  SchemaID: string;
  ApplicationName: string;
  ApplicationVersion: string;
  EngineName: string;
  EngineVersion: string;
  ApiVersion: string;
  EnabledLayerCount: number;
  EnabledLayerNames: string[];
  EnabledExtensionCount: number;
  EnabledExtensionNames: string[];
  Comments: string;
}

export interface InstanceExtended extends Instance {
  InstanceID: string;
  CreatedDate: string;
}
