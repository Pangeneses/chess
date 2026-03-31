import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SkinPage } from './skin.page';

describe('SkinPage', () => {
  let Page: SkinPage;
  let fixture: ComponentFixture<SkinPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkinPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SkinPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
