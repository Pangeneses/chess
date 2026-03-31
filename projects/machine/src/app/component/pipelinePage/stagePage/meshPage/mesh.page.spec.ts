import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeshPage } from './mesh.page';

describe('MeshPage', () => {
  let Page: MeshPage;
  let fixture: ComponentFixture<MeshPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeshPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MeshPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
