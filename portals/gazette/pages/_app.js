import "@/styles/gazette-tokens.css";  // Tokens FIRST - defines variables
import "@/styles/globals.css";          // Globals SECOND - uses tokens

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}
