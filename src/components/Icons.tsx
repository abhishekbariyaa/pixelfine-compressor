type IconName = "plus" | "shield" | "image" | "upload" | "download" | "trash" | "sliders" | "save" | "magnify";

const paths: Record<IconName, string> = {
  magnify: "M10 3a7 7 0 1 0 4.4 12.44L20 21l1.5-1.5-5.56-5.6A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-1 2v2H7v2h2v2h2v-2h2V9h-2V7z",
  plus: "M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z",
  shield: "M12 2 4 5v6c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5l-8-3zm-1.2 14-4-4 1.4-1.4 2.6 2.6 5-5 1.4 1.4-6.4 6.4z",
  image: "M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM4 18l5-6 3.5 4 2.5-3 5 5H4zm12-8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z",
  upload: "M11 16h2V7.8l3.6 3.6L18 10l-6-6-6 6 1.4 1.4L11 7.8V16zM4 17v3h16v-3h-2v1H6v-1z",
  download: "M11 4h2v8.2l3.6-3.6L18 10l-6 6-6-6 1.4-1.4 3.6 3.6V4zM4 17v3h16v-3h-2v1H6v-1z",
  trash: "M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-4l-1-1h-4L9 4H5v2h14V4z",
  sliders: "M3 6h11V4H3v2zm15-2v2h3V4h-3zM3 13h3v-2H3v2zm7-2v2h11v-2H10zM3 20h11v-2H3v2zm15-2v2h3v-2h-3zM14 2h4v6h-4zm-8 7h4v6H6zm8 7h4v6h-4z",
  save: "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM6 5h9v5H6V5z"
};

export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d={paths[name]} fillRule="evenodd" />
  </svg>
);
