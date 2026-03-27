import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShellPage } from './shell.page';

describe('ShellPage', () => {
  let Page: ShellPage;
  let fixture: ComponentFixture<ShellPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShellPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ShellPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});