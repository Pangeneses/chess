import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectoryURIPageComponent } from './directory.uri.component';

describe('DirectoryURIPageComponent', () => {
  let component: DirectoryURIPageComponent;
  let fixture: ComponentFixture<DirectoryURIPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DirectoryURIPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DirectoryURIPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
