import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PipelinePage } from './pipeline.page';

describe('PipelinePage', () => {
  let Page: PipelinePage;
  let fixture: ComponentFixture<PipelinePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PipelinePage],
    }).compileComponents();

    fixture = TestBed.createComponent(PipelinePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});