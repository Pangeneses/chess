import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QueuePage } from './queue.page';

describe('QueuePage', () => {
  let Page: QueuePage;
  let fixture: ComponentFixture<QueuePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QueuePage],
    }).compileComponents();

    fixture = TestBed.createComponent(QueuePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
