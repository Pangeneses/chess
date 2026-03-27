import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IteratorPage } from './iterator.page';

describe('IteratorPage', () => {
  let Page: IteratorPage;
  let fixture: ComponentFixture<IteratorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IteratorPage],
    }).compileComponents();

    fixture = TestBed.createComponent(IteratorPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
