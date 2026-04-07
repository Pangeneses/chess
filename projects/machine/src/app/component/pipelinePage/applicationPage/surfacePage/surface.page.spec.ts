import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurfacePage } from './surface.page';

describe('SurfacePage', () => {
  let Page: SurfacePage;
  let fixture: ComponentFixture<SurfacePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurfacePage],
    }).compileComponents();

    fixture = TestBed.createComponent(SurfacePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
