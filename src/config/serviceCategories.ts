import { Palette, Eye, Sparkles, Scissors } from "lucide-react";

export const categoryInfo: Record<string, { icon: any; title: string; description: string; href: string }> = {
  makeup: {
    icon: Palette,
    title: "Professional Makeup",
    description: "Transform your look with our expert makeup artistry",
    href: "/booking/makeup"
  },
  lashes: {
    icon: Eye,
    title: "Lash Extensions",
    description: "Enhance your natural beauty with premium lash treatments",
    href: "/booking/lashes"
  },
  nails: {
    icon: Sparkles,
    title: "Nail Artistry",
    description: "Exquisite nail designs and treatments for perfect hands",
    href: "/booking/nails"
  },
  hair: {
    icon: Scissors,
    title: "Hair Braiding",
    description: "Beautiful braided styles celebrating natural hair",
    href: "/booking/hair"
  },
};

export const serviceCategories = [
  {
    key: 'makeup',
    icon: Palette,
    title: "Professional Makeup",
    description: "Transform your look with our expert makeup artistry",
    href: "/booking/makeup",
  },
  {
    key: 'lashes',
    icon: Eye,
    title: "Lash Extensions",
    description: "Enhance your natural beauty with premium lash treatments",
    href: "/booking/lashes",
  },
  {
    key: 'nails',
    icon: Sparkles,
    title: "Nail Artistry",
    description: "Exquisite nail designs and treatments for perfect hands",
    href: "/booking/nails",
  },
  {
    key: 'hair',
    icon: Scissors,
    title: "Hair Braiding",
    description: "Beautiful braided styles celebrating natural hair",
    href: "/booking/hair",
  }
];

export const categoryKeys = serviceCategories.map(c => c.key);
