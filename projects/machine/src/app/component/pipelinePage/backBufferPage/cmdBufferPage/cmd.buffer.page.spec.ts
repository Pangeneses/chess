import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CMDBufferPage } from './cmd.buffer.page';

describe('CMDBufferPage', () => {
  let Page: CMDBufferPage;
  let fixture: ComponentFixture<CMDBufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CMDBufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CMDBufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
