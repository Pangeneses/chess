import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LightingPage } from './lighting.page';

describe('LightingPage', () => {
  let Page: LightingPage;
  let fixture: ComponentFixture<LightingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LightingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LightingPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
