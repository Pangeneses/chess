import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedMemoryPage } from './shared.memory.page';

describe('SharedMemoryPage', () => {
  let Page: SharedMemoryPage;
  let fixture: ComponentFixture<SharedMemoryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedMemoryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedMemoryPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});