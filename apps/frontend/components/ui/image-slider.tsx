"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { StaticImageData } from "next/image";
import hero1 from "@/public/hero1.webp";
import hero2 from "@/public/hero2.webp";
import hero3 from "@/public/hero3.webp";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { JSX } from "react";

interface ImageData {
  src: StaticImageData;
}

const images: ImageData[] = [
  { src: hero1 },
  { src: hero2 },
  { src: hero3 },
];

export default function ImageSlider(): JSX.Element {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const prevSlide = (): void => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + images.length) % images.length
    );
  };

  const nextSlide = (): void => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  useEffect(() => {
    if (!isHovered) {
      const interval = setInterval(() => {
        nextSlide();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isHovered]);

  return (
    <div
      className="relative h-full w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image container — fills parent completely */}
      <div className="relative h-full w-full overflow-hidden rounded-xl">
        <Image
          src={images[currentIndex].src}
          alt={`Slider Image ${currentIndex + 1}`}
          fill
          className="object-cover transition-opacity duration-500 ease-in-out"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>

      {/* Nav buttons — overlay the image, full height */}
      <button
        className="absolute left-2 top-0 z-10 flex h-full items-center justify-center rounded-lg bg-text-primary/60 p-2 text-white/70 opacity-0 transition-opacity hover:bg-text-primary/80 hover:text-white group-hover:opacity-100"
        onClick={prevSlide}
        aria-label="Previous image"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        className="absolute right-2 top-0 z-10 flex h-full items-center justify-center rounded-lg bg-text-primary/60 p-2 text-white/70 opacity-0 transition-opacity hover:bg-text-primary/80 hover:text-white group-hover:opacity-100"
        onClick={nextSlide}
        aria-label="Next image"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Indicator dots */}
      <div className="absolute bottom-3 left-0 right-0 z-10 flex justify-center gap-2">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to image ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? "w-8 bg-accent-primary"
                : "w-1.5 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
