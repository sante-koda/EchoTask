import ImageSlider from "../ui/image-slider";

interface HeroImagePlaceholderProps {
  imageSrc?: string;
  imageAlt?: string;
}

export function HeroImagePlaceholder({
  imageSrc,
  imageAlt = "EchoTask product screenshot",
}: HeroImagePlaceholderProps) {
  return (
    <div className="relative">
      {/* Radial backdrop blob */}
      <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-accent-soft opacity-60 blur-3xl" />

      {/* Image container — aspect ratio, rounded, clips slider overflow */}
      <div className="relative aspect-[5/6] w-full max-w-md overflow-hidden rounded-2xl">
        <ImageSlider />
      </div>
    </div>
  );
}
