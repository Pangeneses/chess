import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GBufferPage } from './gbuffer.page';

describe('GBufferPage', () => {
  let Page: GBufferPage;
  let fixture: ComponentFixture<GBufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GBufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(GBufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
