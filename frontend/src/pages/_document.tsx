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
                
                {/* Twitter Card Metadata */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="WellFed - Automated Food Donations. Serious Tax Savings" />
                <meta name="twitter:description" content="Connect with local nonprofits and meaningfully reduce your tax bill while helping eliminate food waste." />
                <meta name="twitter:image" content="https://wellfed.app/images/twitter-card.png" />
                <meta name="twitter:siteid" content="1910096540154429440" />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    )
} 