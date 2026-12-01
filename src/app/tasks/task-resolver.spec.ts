import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';
import { taskResolver } from './task-resolver';
import { Task } from '../core/models/task.model';

describe('taskResolver', () => {
  const executeResolver: ResolveFn<Task | undefined> = (...resolverParameters) =>
    TestBed.runInInjectionContext(() => taskResolver(...resolverParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });
});
