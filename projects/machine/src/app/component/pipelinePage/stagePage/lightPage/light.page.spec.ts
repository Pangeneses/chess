import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LightPage } from './light.page';

describe('LightPage', () => {
  let Page: LightPage;
  let fixture: ComponentFixture<LightPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LightPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LightPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
