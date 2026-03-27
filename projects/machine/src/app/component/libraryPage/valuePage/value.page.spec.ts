import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValuePage } from './value.page';

describe('ValuePage', () => {
  let Page: ValuePage;
  let fixture: ComponentFixture<ValuePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValuePage],
    }).compileComponents();

    fixture = TestBed.createComponent(ValuePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});