import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MemoryPage } from './memory.page';

describe('MemoryPage', () => {
  let Page: MemoryPage;
  let fixture: ComponentFixture<MemoryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemoryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(MemoryPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
