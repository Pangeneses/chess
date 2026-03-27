import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComputeKernelPage } from './compute.kernel.page';

describe('ComputeKernelPage', () => {
  let component: ComputeKernelPage;
  let fixture: ComponentFixture<ComputeKernelPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComputeKernelPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ComputeKernelPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
