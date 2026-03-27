import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectPage } from './project.page';

describe('ProjectPage', () => {
  let Page: ProjectPage;
  let fixture: ComponentFixture<ProjectPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});