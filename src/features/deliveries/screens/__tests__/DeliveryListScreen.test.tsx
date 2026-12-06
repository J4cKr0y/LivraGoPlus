jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
  addEventListener: jest.fn(() => jest.fn()),
}));

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { DeliveryListScreen } from '../DeliveryListScreen';

const mockedNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: mockedNavigate,
  }),
}));

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getCurrentPositionAsync: jest.fn().mockResolvedValue({
    coords: { latitude: 48.8566, longitude: 2.3522 },
  }),
  Accuracy: { Balanced: 3 },
}));

jest.mock('../../../../core/utils/distanceUtils', () => ({
  calculateTotalRouteDistance: jest.fn(() => 0),
}));

const mockFetchDeliveries = jest.fn();
const mockGetDeliveries = jest.fn();
const mockOptimizeTour = jest.fn();

jest.mock('../../../../core/di/ServiceContext', () => ({
  useServices: () => ({
    deliveryService: {
      getDeliveries: mockGetDeliveries,
    },
    routeOptimizer: {
      optimizeTour: mockOptimizeTour,
    },
  }),
}));

let mockStoreState: any;
jest.mock('../../store/useDeliveryStore', () => ({
  useDeliveryStore: () => mockStoreState,
}));

describe('DeliveryListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStoreState = {
      deliveries: [],
      isLoading: false,
      stats: null,
      fetchDeliveries: mockFetchDeliveries,
      setOptimizedDeliveries: jest.fn(),
    };
  });

  it('should navigate to Scan screen when scan button is pressed', async () => {
    render(<DeliveryListScreen navigation={{ navigate: mockedNavigate } as any} />);

    const scanButton = await waitFor(() => screen.getByText('+'));
    fireEvent.press(scanButton);

    expect(mockedNavigate).toHaveBeenCalledWith('Scan');
  });

  it('should navigate to DeliveryDetail when a delivery card is pressed', async () => {
    mockStoreState.deliveries = [
      {
        id: '123-abc',
        status: 'PENDING',
        address: { fullText: '123 Avenue de la République' },
      },
    ];

    render(<DeliveryListScreen navigation={{ navigate: mockedNavigate } as any} />);

    const deliveryCard = await waitFor(() => screen.getByText('123 Avenue de la République'));
    fireEvent.press(deliveryCard);

    expect(mockedNavigate).toHaveBeenCalledWith('DeliveryDetail', {
      deliveryId: '123-abc',
    });
  });
});
