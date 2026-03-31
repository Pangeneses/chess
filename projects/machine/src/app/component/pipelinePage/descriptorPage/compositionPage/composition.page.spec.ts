import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompositionPage } from './composition.page'

describe('CompositionPage', () => {
  let Page: CompositionPage;
  let fixture: ComponentFixture<CompositionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompositionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CompositionPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
