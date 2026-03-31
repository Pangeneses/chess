import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputPage } from './input.page';

describe('InputPage', () => {
  let Page: InputPage;
  let fixture: ComponentFixture<InputPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputPage],
    }).compileComponents();

    fixture = TestBed.createComponent(InputPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
