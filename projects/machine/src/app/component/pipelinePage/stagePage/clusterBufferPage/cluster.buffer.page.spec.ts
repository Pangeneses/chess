import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClusterBufferPage } from './cluster.buffer.page';

describe('ClusterBufferPage', () => {
  let Page: ClusterBufferPage;
  let fixture: ComponentFixture<ClusterBufferPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClusterBufferPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ClusterBufferPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
