import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectoryURIPage } from './directory.uri.page';

describe('DirectoryURIPage', () => {
  let Page: DirectoryURIPage;
  let fixture: ComponentFixture<DirectoryURIPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DirectoryURIPage],
    }).compileComponents();

    fixture = TestBed.createComponent(DirectoryURIPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
