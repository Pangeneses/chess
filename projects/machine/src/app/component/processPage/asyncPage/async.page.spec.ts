import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsyncPage } from './async.page';

describe('AsyncPage', () => {
  let Page: AsyncPage;
  let fixture: ComponentFixture<AsyncPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsyncPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AsyncPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});