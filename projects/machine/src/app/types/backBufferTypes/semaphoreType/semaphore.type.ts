export interface Semaphore {
  SchemaID: string;
  SemaphoreCreateInfoFlags: number;
  FenceCreateInfoFlags: number;
  Comments: string;
}

export interface SemaphoreExtended extends Semaphore {
  SemaphoreID: string;
  CreatedDate: string;
}