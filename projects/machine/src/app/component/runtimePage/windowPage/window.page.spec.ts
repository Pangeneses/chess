import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WindowPage } from './window.page';

describe('WindowPage', () => {
  let Page: WindowPage;
  let fixture: ComponentFixture<WindowPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WindowPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WindowPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
