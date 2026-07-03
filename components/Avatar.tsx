import { colorFromSeed, initialsFromName } from "@/lib/colors";

export default function Avatar({
  name,
  seed,
  size = 32,
  avatarUrl,
}: {
  name: string;
  seed: string;
  size?: number;
  avatarUrl?: string | null;
}) {
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={name}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: colorFromSeed(seed),
        fontSize: size * 0.38,
      }}
    >
      {initialsFromName(name)}
    </div>
  );
}
