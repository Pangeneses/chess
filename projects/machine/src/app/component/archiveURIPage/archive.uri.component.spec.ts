import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArchiveURIPageComponent } from './archive.uri.component';

describe('ArchiveURIPageComponent', () => {
  let component: ArchiveURIPageComponent;
  let fixture: ComponentFixture<ArchiveURIPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArchiveURIPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ArchiveURIPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});