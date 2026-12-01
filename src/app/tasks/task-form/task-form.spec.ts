import { provideZonelessChangeDetection, Signal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { delay, Observable, of } from 'rxjs';
import { TaskForm } from './task-form';
import { TasksStateService } from '../tasks.state.service';
import { UniqueTitleValidator } from '../../core/validators/unique-title.validator';
import { Task } from '../../core/models/task.model';
import type { Mock } from 'vitest';
function tickAsync(delayMs = 0): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}
describe('TaskForm', () => {
  let component: TaskForm;
  let fixture: ComponentFixture<TaskForm>;
  let mockTasksStateService: {
    addTask: Mock<(task: Omit<Task, 'id'>) => Observable<Task>>;
    isAdding: Signal<boolean>;
    addError: Signal<string | null>;
  };

  let mockUniqueTitleValidator: { validate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockTasksStateService = {
      addTask: vi
        .fn<(task: Omit<Task, 'id'>) => Observable<Task>>()
        .mockName('TasksStateService.addTask'),
      isAdding: signal(false),
      addError: signal(null),
    };
    mockTasksStateService.addTask.mockReturnValue(
      of({ id: '1', title: 'Mock task', description: '', status: 'TODO' }),
    );
    mockUniqueTitleValidator = {
      validate: vi.fn().mockName('UniqueTitleValidator.validate'),
    };
    mockUniqueTitleValidator.validate.mockReturnValue(of(null));
  });
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskForm, ReactiveFormsModule],
      providers: [
        provideZonelessChangeDetection(),
        { provide: TasksStateService, useValue: mockTasksStateService },
        { provide: UniqueTitleValidator, useValue: mockUniqueTitleValidator },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('doit activer le bouton de soumission quand le formulaire est valide', () => {
    const submitButton = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(submitButton.disabled).toBe(true);
    const titleInput = fixture.nativeElement.querySelector('#title');
    titleInput.value = 'Un titre valide';
    titleInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submitButton.disabled).toBe(false);
  });

  it('doit appeler la méthode addTask du service lors de la soumission du formulaire', () => {
    const titleInput = fixture.nativeElement.querySelector('#title');
    titleInput.value = 'Titre de test';
    titleInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const submitButton = fixture.nativeElement.querySelector('button[type="submit"]');
    submitButton.click();
    fixture.detectChanges();
    expect(mockTasksStateService.addTask).toHaveBeenCalledExactlyOnceWith({
      title: 'Titre de test',
      description: '',
      status: 'TODO',
    });
  });

  it('doit afficher un message d\'erreur si la description contient un mot interdit et que le champ a été "touché"', () => {
    const descriptionInput = fixture.nativeElement.querySelector('#description');
    descriptionInput.value = 'Je vais faire de la procrastination';
    descriptionInput.dispatchEvent(new Event('input'));
    descriptionInput.dispatchEvent(new Event('blur')); // On simule le "blur" pour passer le champ en "touched"
    fixture.detectChanges();
    const errorElement = fixture.nativeElement.querySelector('small');
    expect(errorElement.textContent).toContain('Le mot "procrastination" est interdit.');
  });

  //////////////
  it('doit afficher un message d\'erreur si le titre est déjà pris et que le champ a été "touché"', async () => {
    mockUniqueTitleValidator.validate.mockReturnValue(
      of({
        uniqueTitle: true,
      }).pipe(delay(0)),
    );
    const titleInput = fixture.nativeElement.querySelector('#title');
    titleInput.value = 'Un titre déjà pris';
    titleInput.dispatchEvent(new Event('input'));
    titleInput.dispatchEvent(new Event('blur'));
    await tickAsync(0);
    await fixture.whenStable();
    const errorElement = fixture.nativeElement.querySelector('.error');
    expect(errorElement.textContent).toContain('Titre en doublon');
  });
});
