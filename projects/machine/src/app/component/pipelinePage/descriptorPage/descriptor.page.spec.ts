import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DescriptorPage } from './descriptor.page';

describe('DescriptorPage', () => {
  let Page: DescriptorPage;
  let fixture: ComponentFixture<DescriptorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DescriptorPage],
    }).compileComponents();

    fixture = TestBed.createComponent(DescriptorPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
