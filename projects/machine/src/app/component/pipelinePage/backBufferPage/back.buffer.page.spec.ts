import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BackBufferPage } from './back.buffer.page';

describe('BackBufferPage', () => {
  let Page: BackBufferPage;
  let fixture: ComponentFixture<BackBufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackBufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BackBufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
