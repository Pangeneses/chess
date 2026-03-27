import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Machine } from './machine.page';

describe('MachinePage', () => {
  let Page: MachinePage;
  let fixture: ComponentFixture<MachinePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MachinePage],
    }).compileComponents();

    fixture = TestBed.createComponent(MachinePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
