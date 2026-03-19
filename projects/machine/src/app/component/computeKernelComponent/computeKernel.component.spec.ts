import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComputeKernelComponent } from './compute.kernel.component';

describe('ComputeKernelComponent', () => {
  let component: ComputeKernelComponent;
  let fixture: ComponentFixture<ComputeKernelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComputeKernelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ComputeKernelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
