import { Toaster } from 'react-hot-toast';

export const Toast = () => {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        success: {
          duration: 3000,
          style: {
            background: '#10B981',
            color: '#fff',
            fontWeight: 500,
          },
        },
        error: {
          duration: 4000,
          style: {
            background: '#EF4444',
            color: '#fff',
            fontWeight: 500,
          },
        },
        loading: {
          duration: 2000,
          style: {
            background: '#3B82F6',
            color: '#fff',
            fontWeight: 500,
          },
        },
      }}
    />
  );
};
