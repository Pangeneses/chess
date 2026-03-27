import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PipePage } from './pipe.page';

describe('PipePage', () => {
  let Page: PipePage;
  let fixture: ComponentFixture<PipePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PipePage],
    }).compileComponents();

    fixture = TestBed.createComponent(PipePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});