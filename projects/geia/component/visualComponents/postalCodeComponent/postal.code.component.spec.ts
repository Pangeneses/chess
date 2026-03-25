import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostalCodeComponent } from './postal.code.component';

describe('postalCodeComponent component', () => {
  let component: PostalCodeComponent;
  let fixture: ComponentFixture<PostalCodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PostalCodeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PostalCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
