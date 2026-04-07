import { ComponentFixture, TestBed } from '@angular/core/testing';

import { REPLACE } from './cmd.buffer.page';

describe('REPLACE', () => {
  let Page: REPLACE;
  let fixture: ComponentFixture<REPLACE>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [REPLACE],
    }).compileComponents();

    fixture = TestBed.createComponent(REPLACE);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
