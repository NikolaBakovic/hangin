import React from 'react';
import { render } from '@testing-library/react';
import App from './App';
import '@testing-library/jest-dom';

test('renders App component', () => {
  const { container } = render(<App /> as React.ReactElement);
  expect(container.firstChild).toBeTruthy();
});
