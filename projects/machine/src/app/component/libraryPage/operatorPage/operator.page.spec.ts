import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperatorPage } from './operator.page';

describe('OperatorPage', () => {
  let Page: OperatorPage;
  let fixture: ComponentFixture<OperatorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OperatorPage],
    }).compileComponents();

    fixture = TestBed.createComponent(OperatorPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});