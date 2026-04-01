import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndirectCMDPage } from './indirect.cmd.page';

describe('IndirectCMDPage', () => {
  let Page: IndirectCMDPage;
  let fixture: ComponentFixture<IndirectCMDPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndirectCMDPage],
    }).compileComponents();

    fixture = TestBed.createComponent(IndirectCMDPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
