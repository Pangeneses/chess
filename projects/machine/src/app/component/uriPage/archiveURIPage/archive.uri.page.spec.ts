import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArchiveURIPage } from './archive.uri.page';

describe('ArchiveURIPage', () => {
  let Page: ArchiveURIPage;
  let fixture: ComponentFixture<ArchiveURIPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArchiveURIPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ArchiveURIPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
