import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
    return (
        <Html>
            <Head>
                <link
                    href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600;700&family=Coda&display=swap"
                    rel="stylesheet"
                />
                <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    )
} 