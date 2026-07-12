import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let component: ConfirmDialogComponent;

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
  });

  function confirmButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelectorAll('button')[1];
  }

  it('keeps confirm enabled when a reason is not required', () => {
    fixture.componentRef.setInput('requireReason', false);
    fixture.detectChanges();
    expect(confirmButton().disabled).toBeFalse();
  });

  it('disables confirm until a reason is entered when required', () => {
    fixture.componentRef.setInput('requireReason', true);
    fixture.detectChanges();
    expect(confirmButton().disabled).toBeTrue();

    component.reason.set('policy violation');
    fixture.detectChanges();
    expect(confirmButton().disabled).toBeFalse();
  });

  it('emits the reason on confirm', () => {
    fixture.componentRef.setInput('requireReason', true);
    component.reason.set('policy violation');
    fixture.detectChanges();

    const emitted = jasmine.createSpy('confirmed');
    component.confirmed.subscribe(emitted);
    confirmButton().click();

    expect(emitted).toHaveBeenCalledWith('policy violation');
  });

  it('emits cancelled when cancel is clicked', () => {
    fixture.detectChanges();
    const emitted = jasmine.createSpy('cancelled');
    component.cancelled.subscribe(emitted);
    fixture.nativeElement.querySelectorAll('button')[0].click();
    expect(emitted).toHaveBeenCalled();
  });
});
