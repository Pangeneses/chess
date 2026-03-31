import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RenderTargetPage } from './render.target.page';

describe('RenderTargetPage', () => {
  let Page: RenderTargetPage;
  let fixture: ComponentFixture<RenderTargetPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RenderTargetPage],
    }).compileComponents();

    fixture = TestBed.createComponent(RenderTargetPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
