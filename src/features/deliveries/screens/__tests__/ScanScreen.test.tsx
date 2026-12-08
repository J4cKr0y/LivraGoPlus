import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { ScanScreen } from '../ScanScreen';

const mockedGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockedGoBack,
  }),
}));

const mockExtractAddressTextFromImage = jest.fn().mockResolvedValue('123 Rue de la Paix');
const mockSaveTypedAddress = jest.fn().mockResolvedValue(true);

jest.mock('../../../../core/di/ServiceContext', () => ({
  useServices: () => ({
    deliveryService: {
      extractAddressTextFromImage: mockExtractAddressTextFromImage,
      saveTypedAddress: mockSaveTypedAddress,
    },
  }),
}));

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
}));

jest.mock('expo-camera', () => {
  const ActualReact = require('react');

  return {
    useCameraPermissions: () => [{ granted: true }, jest.fn()],
    CameraView: ActualReact.forwardRef((props: any, ref: any) => {
      ActualReact.useImperativeHandle(ref, () => ({
        takePictureAsync: jest.fn().mockResolvedValue({ uri: 'file://fake-photo.jpg' }),
      }));
      return <>{props.children}</>;
    }),
  };
});

describe('ScanScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should take a picture, call the delivery service, and go back', async () => {
    render(<ScanScreen />);

    const captureButton = await waitFor(() => screen.getByTestId('capture-button'));
    fireEvent.press(captureButton);

    await waitFor(() => {
      expect(mockExtractAddressTextFromImage).toHaveBeenCalledWith('file://fake-photo.jpg');
      expect(mockSaveTypedAddress).toHaveBeenCalledWith('123 Rue de la Paix');
      expect(mockedGoBack).toHaveBeenCalled();
    });
  });
});
