import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeometryPage } from './mesh.geometry.page';

describe('GeometryPage', () => {
  let Page: GeometryPage;
  let fixture: ComponentFixture<GeometryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeometryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(GeometryPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
