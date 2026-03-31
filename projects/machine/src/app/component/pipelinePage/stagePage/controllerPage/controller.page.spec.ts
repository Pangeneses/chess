import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControllerPage } from './controller.page';

describe('ControllerPage', () => {
  let Page: ControllerPage;
  let fixture: ComponentFixture<ControllerPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ControllerPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ControllerPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
