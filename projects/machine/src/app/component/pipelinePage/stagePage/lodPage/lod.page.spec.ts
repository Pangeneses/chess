import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LODPage } from './lod.page';

describe('LODPage', () => {
  let Page: LODPage;
  let fixture: ComponentFixture<LODPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LODPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LODPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
