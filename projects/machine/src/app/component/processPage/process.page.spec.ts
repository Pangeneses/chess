import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessPage } from './process.page';

describe('ProcessPage', () => {
  let Page: ProcessPage;
  let fixture: ComponentFixture<ProcessPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});