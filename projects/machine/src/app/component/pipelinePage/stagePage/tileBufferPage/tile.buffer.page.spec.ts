import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TileBufferPage } from './tile.buffer.page';

describe('TileBufferPage', () => {
  let Page: TileBufferPage;
  let fixture: ComponentFixture<TileBufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TileBufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TileBufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
