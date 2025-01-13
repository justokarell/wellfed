import type { AppProps } from 'next/app';
import { ThemeProvider } from '@/src/context/ThemeContext';
import '../styles/globals.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Metadata } from 'next';
import { AuthProvider } from '@/src/context/AuthContext';

export const metadata: Metadata = {
  title: 'FreeFare',
  description: 'FreeFare donation platform',
}

// Add Google Fonts link for signature font
const GoogleFonts = () => (
  <link
    href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&display=swap"
    rel="stylesheet"
  />
);

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <GoogleFonts />
        <Component {...pageProps} />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default MyApp; 