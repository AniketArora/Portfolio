const resumeCache = "public, max-age=0, must-revalidate";
const resumeCanonical = '<https://aniketarora.be/resume.pdf>; rel="canonical"';

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/resume.pdf",
        headers: [
          { key: "Cache-Control", value: resumeCache },
          { key: "Link", value: resumeCanonical }
        ]
      },
      {
        source: "/resume",
        headers: [
          { key: "Cache-Control", value: resumeCache },
          { key: "Link", value: resumeCanonical }
        ]
      },
      {
        source: "/resume/",
        headers: [
          { key: "Cache-Control", value: resumeCache },
          { key: "Link", value: resumeCanonical }
        ]
      }
    ];
  },
  async redirects() {
    return [
      {
        source: "/resume",
        destination: "/resume.pdf",
        permanent: true
      },
      {
        source: "/resume/",
        destination: "/resume.pdf",
        permanent: true
      }
    ];
  }
};

module.exports = nextConfig;
