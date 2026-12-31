const paths = {
  home: "M3 10 12 3l9 7v11h-7v-7h-4v7H3z",
  article: "M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h6",
  dashboard: "M3 3v18h18M8 16v-5M13 16V5M18 16V9",
  replay: "M4 5v6h6M4 11a8 8 0 1 1 2 7M12 8v5l3 2",
  code: "M7 6l-5 6 5 6M17 6l5 6-5 6M14 4l-4 16"
};

export default function ProjectIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      className="c-projects__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
