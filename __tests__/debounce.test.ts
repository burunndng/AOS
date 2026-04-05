import { describe, it, expect, vi } from 'vitest';
import { createDebounce } from '../utils/debounce'; 

describe('createDebounce', () => {
  it('should only call the function once after delay when rapidly called', async () => {
    const mockFn = vi.fn();
    const debounced = createDebounce(mockFn, 100);
 
    debounced('first');
    debounced('second');
    debounced('third');

    expect(mockFn).not.toHaveBeenCalled();

    await new Promise(resolve => setTimeout(resolve, 150));
    expect(mockFn).toHaveBeenCalledOnce();
    expect(mockFn).toHaveBeenCalledWith('third');
  });

  it('should call function immediately with force flag', async () => {
    const mockFn = vi.fn();
    const debounced = createDebounce(mockFn, 100);

    debounced('first');
    debounced.flush();

    expect(mockFn).toHaveBeenCalledWith('first');
  });

  it('should cancel pending calls', async () => {
    const mockFn = vi.fn();
    const debounced = createDebounce(mockFn, 100);

    debounced('first');
    debounced.cancel();

    await new Promise(resolve => setTimeout(resolve, 150));
    expect(mockFn).not.toHaveBeenCalled();
  });
});
