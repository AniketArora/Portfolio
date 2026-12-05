const resumeCache = "public, max-age=0, must-revalidate";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/resume.pdf",
        headers: [{ key: "Cache-Control", value: resumeCache }]
      },
      {
        source: "/resume",
        headers: [{ key: "Cache-Control", value: resumeCache }]
      }
    ];
  },
  async rewrites() {
    return [
      {
        source: "/resume",
        destination: "/resume.pdf"
      }
    ];
  }
};

module.exports = nextConfig;
