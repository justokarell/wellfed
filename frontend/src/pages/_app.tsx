import type { AppProps } from 'next/app';
import { ThemeProvider } from '@/src/context/ThemeContext';
import '../styles/globals.css';
import { AuthProvider } from '@/src/context/AuthContext';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Component {...pageProps} />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default MyApp; 