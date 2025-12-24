/**
 * Test Utilities
 * Custom render functions and helpers for testing React components
 */

import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';

// Add any providers your app uses here (e.g., Router, Theme, etc.)
// Example:
// import { ThemeProvider } from '../theme';
// import { BrowserRouter } from 'react-router-dom';

interface AllTheProvidersProps {
  children: React.ReactNode;
}

const AllTheProviders = ({ children }: AllTheProvidersProps) => {
  return (
    <>
      {/* Add your providers here */}
      {/* <ThemeProvider theme={defaultTheme}> */}
      {children}
      {/* </ThemeProvider> */}
    </>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };

/**
 * Wait for a condition to be true
 */
export const waitFor = async (
  callback: () => boolean | Promise<boolean>,
  options: { timeout?: number; interval?: number } = {},
): Promise<void> => {
  const { timeout = 3000, interval = 50 } = options;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await callback()) {
      return;
    }
    await new Promise(resolve => setTimeout(resolve, interval));
  }

  throw new Error('waitFor timeout exceeded');
};
