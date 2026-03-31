import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RayTracingPage } from './ray.tracing.page';

describe('RayTracingPage', () => {
  let Page: RayTracingPage;
  let fixture: ComponentFixture<RayTracingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RayTracingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(RayTracingPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
