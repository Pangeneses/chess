import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstancePage } from './instance.page';

describe('InstancePage', () => {
  let Page: InstancePage;
  let fixture: ComponentFixture<InstancePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstancePage],
    }).compileComponents();

    fixture = TestBed.createComponent(InstancePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
