

const DEFAULT_AVATAR = "/imgs/default-avatar.jpg";

export default function Avatar({ src, name, size = 28 }) {
  const imageSrc = src || DEFAULT_AVATAR;

  return (
    <img
      src={imageSrc}
      alt={name || ""}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  );
}
