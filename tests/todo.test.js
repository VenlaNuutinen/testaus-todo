import { describe, expect, it } from 'vitest';

import {
  isValidTaskPayloadTopic,
  isValidTaskPayloadTextLengths,
  toggleTaskCompletion,
  removeTask,
} from '../public/taskStore.js';

/* Tekoälyn käyttö:
Käytin tekoälyä nopeuttaakseen muuttujien ja funktioiden etsintää. 
Kysyin tekoälyltä apua jumin yli pääsemiseksi esim. halusin pitkän stringin mutta en tajunnut miten sen saatiin tehtyä*/

describe('TODO-sovelluksen testaus', function () {
  it('should check if topic is valid and return false', () => {
    const payload = {
      topic: '',
      priority: 'medium',
      status: 'todo',
      description: '',
    };

    expect(isValidTaskPayloadTopic(payload)).toBe(false);
  });
  it('should check if topic is valid with only spaces and return false', () => {
    const payload = {
      topic: '   ',
      priority: 'medium',
      status: 'todo',
      description: '',
    };

    expect(isValidTaskPayloadTopic(payload)).toBe(false);
  });
  it('should check if topic length is valid and return false', () => {
    const payload = {
      topic: 'a'.repeat(121),
      priority: 'medium',
      status: 'todo',
      description: '',
    };

    expect(isValidTaskPayloadTextLengths(payload)).toBe(false);
  });

  it('should check if description length is valid and return false', () => {
    const payload = {
      topic: 'Test task',
      priority: 'medium',
      status: 'todo',
      description: 'a'.repeat(101),
    };

    expect(isValidTaskPayloadTextLengths(payload)).toBe(false);
  });

  it('should change a task from incomplete to complete and back and return whether its completed or not', () => {
    const incompleteTask = {
      id: 'test-task-1',
      topic: 'testing completion',
      priority: 'medium',
      status: 'todo',
      description: '',
      completed: false,
      createdAt: 1000,
      updatedAt: 1000,
    };

    const completedTask = toggleTaskCompletion(incompleteTask, 2000);
    expect(completedTask.completed).toBe(true);
    expect(completedTask.status).toBe('done');

    const reopenedTask = toggleTaskCompletion(completedTask, 3000);
    expect(reopenedTask.completed).toBe(false);
    expect(incompleteTask.status).toBe('todo');
  });

  it('should remove only the selected task and return two tasks', () => {
    const tasks = [
      {
        id: 'test-task-1',
        topic: 'First task',
        priority: 'high',
        status: 'todo',
        description: '',
        completed: false,
        createdAt: 1000,
        updatedAt: 1000,
      },
      {
        id: 'test-task-2',
        topic: 'Remove',
        priority: 'medium',
        status: 'todo',
        description: '',
        completed: false,
        createdAt: 2000,
        updatedAt: 2000,
      },
      {
        id: 'test-task-3',
        topic: 'Last task',
        priority: 'low',
        status: 'done',
        description: '',
        completed: true,
        createdAt: 3000,
        updatedAt: 3000,
      },
    ];

    const remainingTasks = removeTask(tasks, 'test-task-2');

    expect(remainingTasks).toHaveLength(2);
  });
});
