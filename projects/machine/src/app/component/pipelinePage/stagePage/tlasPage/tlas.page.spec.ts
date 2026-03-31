import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TLASPage } from './tlas.page';

describe('TLASPage', () => {
  let Page: TLASPage;
  let fixture: ComponentFixture<TLASPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TLASPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TLASPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
