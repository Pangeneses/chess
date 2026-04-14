import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeshGeometryPage } from './mesh.geometry.page';

describe('MeshGeometryPage', () => {
  let Page: MeshGeometryPage;
  let fixture: ComponentFixture<MeshGeometryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeshGeometryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MeshGeometryPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
