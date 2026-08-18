import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, test, expect } from 'vitest';
import Signup from './Signup';
import { api } from '../services/api';

// Mock the api service
vi.mock('../services/api', () => {
  return {
    api: {
      createBusiness: vi.fn(),
    },
  };
});

describe('Signup Onboarding Wizard tests', () => {
  test('Renders and displays Step 1 default state', () => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    expect(screen.getByText('Step 1: Business Profile')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Acme Corporation')).toBeInTheDocument();
  });

  test('Validates required fields in Step 1 and blocks Next Step', () => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    // Leave Business Name empty and click Next Step
    const nextBtn = screen.getByText('Next Step');
    fireEvent.click(nextBtn);

    // Check validation error
    expect(screen.getByText('Business name is required')).toBeInTheDocument();
  });

  test('Walks through wizard with localization defaults and submits successfully', async () => {
    // Mock successful createBusiness call
    api.createBusiness.mockResolvedValue({
      id: 'mock-uuid-1234',
      businessName: 'Vertex Labs',
      subscriptionPlan: 'FREE',
      aiEnabled: false,
      instagramConnected: false,
    });

    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    // STEP 1: Fill name and proceed
    const nameInput = screen.getByPlaceholderText('Acme Corporation');
    fireEvent.change(nameInput, { target: { value: 'Vertex Labs' } });
    fireEvent.click(screen.getByText('Next Step'));

    // STEP 2: Rendered and displays email required error if empty
    expect(screen.getByText('Step 2: Contact Information')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Next Step'));
    expect(screen.getByText('Email address is required')).toBeInTheDocument();

    // Fill valid email and proceed
    const emailInput = screen.getByPlaceholderText('ops@acme.com');
    fireEvent.change(emailInput, { target: { value: 'hello@vertexlabs.io' } });
    fireEvent.click(screen.getByText('Next Step'));

    // STEP 3: Instagram Username
    expect(screen.getByText('Step 3: Instagram Integration')).toBeInTheDocument();
    // Fill Instagram username and proceed
    const igInput = screen.getByPlaceholderText('@mybusinessname');
    fireEvent.change(igInput, { target: { value: 'vertex_labs' } });
    fireEvent.click(screen.getByText('Next Step'));

    // STEP 4: Location. Verify Country default value is "India"
    expect(screen.getByText('Step 4: Location Address')).toBeInTheDocument();
    const addressInput = screen.getByPlaceholderText('123 Innovation Way');
    fireEvent.change(addressInput, { target: { value: '123 Tech Lane' } });
    const countryInput = screen.getByPlaceholderText('India');
    expect(countryInput.value).toBe('India');
    fireEvent.click(screen.getByText('Next Step'));

    // STEP 5: Settings & Hours. Verify defaults
    expect(screen.getByText('Step 5: Settings & Operating Hours')).toBeInTheDocument();
    // Default Timezone is Asia/Kolkata
    expect(screen.getByDisplayValue('India (IST, GMT+05:30)')).toBeInTheDocument();
    // Default Currency is INR
    expect(screen.getByDisplayValue('INR (₹)')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Next Step'));

    // STEP 6: Review
    expect(screen.getByText('Step 6: Review & Finalize Workspace')).toBeInTheDocument();
    // Check summarized parameters are printed
    expect(screen.getByText('Vertex Labs')).toBeInTheDocument();
    expect(screen.getByText('hello@vertexlabs.io')).toBeInTheDocument();
    expect(screen.getByText('India')).toBeInTheDocument();
    expect(screen.getByText('Asia/Kolkata')).toBeInTheDocument();

    // Submit form
    fireEvent.click(screen.getByText('Create Business'));

    // Verify success receipt is displayed with parameters
    await waitFor(() => {
      expect(screen.getByText('Business Workspace Created!')).toBeInTheDocument();
      expect(screen.getByText('mock-uuid-1234')).toBeInTheDocument();
      expect(screen.getByText('Go to Dashboard')).toBeInTheDocument();
    });
  });

  test('Validates chronological operating hours (openTime before closeTime)', () => {
    const { container } = render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    // Fill Step 1 and proceed
    fireEvent.change(screen.getByPlaceholderText('Acme Corporation'), { target: { value: 'Hours test' } });
    fireEvent.click(screen.getByText('Next Step'));

    // Fill Step 2 email and proceed
    fireEvent.change(screen.getByPlaceholderText('ops@acme.com'), { target: { value: 'test@hours.com' } });
    fireEvent.click(screen.getByText('Next Step'));

    // Proceed through Step 3 and Step 4
    fireEvent.click(screen.getByText('Next Step'));
    fireEvent.click(screen.getByText('Next Step'));

    // Step 5: Settings & Hours. Change Monday opening time to 18:00 (which is after default closing 17:00)
    expect(screen.getByText('Step 5: Settings & Operating Hours')).toBeInTheDocument();
    
    // Select Monday opening time input and change it to 18:00
    const timeInputs = container.querySelectorAll('input[type="time"]');
    // Monday openTime is index 0
    fireEvent.change(timeInputs[0], { target: { value: '18:00' } });

    // Click next
    fireEvent.click(screen.getByText('Next Step'));

    // Verify validation error
    expect(screen.getByText('Opening time must be before closing time')).toBeInTheDocument();
  });
});
