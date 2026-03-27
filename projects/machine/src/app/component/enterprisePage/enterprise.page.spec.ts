import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnterprisePage } from './enterprise.page';

describe('EnterprisePage', () => {
  let Page: EnterprisePage;
  let fixture: ComponentFixture<EnterprisePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnterprisePage],
    }).compileComponents();

    fixture = TestBed.createComponent(EnterprisePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
