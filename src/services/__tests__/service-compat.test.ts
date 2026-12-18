import { describe, it, expect } from 'vitest';
import { clientService } from '../clients';
import { transactionService } from '../transactions';
import { projectService } from '../projects';

describe('service compatibility exports', () => {
  it('exposes singleton service objects', () => {
    expect(clientService).toBeTruthy();
    expect(typeof clientService.add).toBe('function');

    expect(transactionService).toBeTruthy();
    expect(typeof transactionService.add).toBe('function');

    expect(projectService).toBeTruthy();
    expect(typeof projectService.add).toBe('function');
  });
});
