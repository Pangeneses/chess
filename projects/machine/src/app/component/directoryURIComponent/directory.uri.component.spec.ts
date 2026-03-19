import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectoryURLComponent } from './directory.url.component';

describe('DirectoryURLComponent', () => {
  let component: DirectoryURLComponent;
  let fixture: ComponentFixture<DirectoryURLComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DirectoryURLComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DirectoryURLComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
