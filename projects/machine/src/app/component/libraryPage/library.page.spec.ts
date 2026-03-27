import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LibraryPage } from './library.page';

describe('LibraryPage', () => {
  let Page: LibraryPage;
  let fixture: ComponentFixture<LibraryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});