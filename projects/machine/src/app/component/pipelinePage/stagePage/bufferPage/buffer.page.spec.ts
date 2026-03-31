import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BufferPage } from './buffer.page';

describe('BufferPage', () => {
  let Page: BufferPage;
  let fixture: ComponentFixture<BufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
