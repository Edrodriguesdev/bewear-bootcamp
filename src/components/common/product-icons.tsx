"use client";

import Image from "next/image";

const brands = [
  { name: "Nike", icon: "simple-icons_nike.svg" },
  { name: "Adidas", icon: "simple-icons_adidas.svg" },
  { name: "Puma", icon: "simple-icons_puma.svg" },
  { name: "NewBalance", icon: "simple-icons_newbalance.svg" },
];

interface ProductIconProps {
  title: string;
}

const ProductIcons = ({ title }: ProductIconProps) => {
  return (
    <div className="space-y-6 px-5">
      <h3 className="px-5 font-semibold">Marcas Parceiras</h3>
      <div className="flex w-full gap-6 overflow-x-auto px-5 [&::-webkit-scrollbar]:hidden">
        {brands.map((brand) => (
          <div
            key={brand.name}
            className="bg-foreground-black flex min-w-[100px] flex-col items-center rounded-3xl border-2 p-2"
          >
            <Image
              src={`/icons-parceiros/${brand.icon}`}
              alt={brand.name}
              width={100}
              height={100}
              className="h-12 w-12 object-contain"
            />
            <span className="mt-2 text-center text-sm">{brand.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductIcons;
