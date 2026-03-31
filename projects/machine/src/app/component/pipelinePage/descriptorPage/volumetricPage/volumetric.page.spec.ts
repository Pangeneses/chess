import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VolumetricPage } from './volumetric.page';

describe('VolumetricPage', () => {
  let Page: VolumetricPage;
  let fixture: ComponentFixture<VolumetricPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VolumetricPage],
    }).compileComponents();

    fixture = TestBed.createComponent(VolumetricPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
