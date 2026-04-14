import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GfxBufferPage } from './gfx.buffer.page';

describe('GfxBufferPage', () => {
  let Page: GfxBufferPage;
  let fixture: ComponentFixture<GfxBufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GfxBufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(GfxBufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
