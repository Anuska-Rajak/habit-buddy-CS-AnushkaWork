import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WeekStrip } from './week-strip';

describe('WeekStrip', () => {
  let component: WeekStrip;
  let fixture: ComponentFixture<WeekStrip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeekStrip],
    }).compileComponents();

    fixture = TestBed.createComponent(WeekStrip);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
