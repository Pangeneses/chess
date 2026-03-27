import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RuntimePage } from './runtime.page';

describe('RuntimePage', () => {
  let Page: RuntimePage;
  let fixture: ComponentFixture<RuntimePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RuntimePage],
    }).compileComponents();

    fixture = TestBed.createComponent(RuntimePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});