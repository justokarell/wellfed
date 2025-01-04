/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    headers: async () => {
        return [
            {
                source: '/mapbox-sw.js',
                headers: [
                    {
                        key: 'Service-Worker-Allowed',
                        value: '/'
                    }
                ]
            }
        ];
    }
};

module.exports = nextConfig; 