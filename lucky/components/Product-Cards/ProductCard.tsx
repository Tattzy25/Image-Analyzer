"use client";

import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogImage,
  MorphingDialogTrigger,
} from "@/components/ui/morphing-dialog";

type ProductCardProps = {
  imageName?: string;
  url: string;
};

const getDisplayName = (imageName: string | undefined, url: string) => {
  if (imageName) {
    return imageName;
  }

  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split("/").at(-1);
    return segment || url;
  } catch {
    return url;
  }
};

export const ProductCard = ({ imageName, url }: ProductCardProps) => {
  const label = getDisplayName(imageName, url);

  return (
    <MorphingDialog>
      <MorphingDialogTrigger className="mb-4 rounded-xl bg-card p-2 shadow-xl">
        <MorphingDialogImage
          alt={label}
          className="block h-auto w-full rounded-md"
          src={url}
        />
      </MorphingDialogTrigger>

      <MorphingDialogContainer>
        <MorphingDialogContent className="overflow-hidden p-2">
          <MorphingDialogClose />
          <MorphingDialogImage
            alt={label}
            className="max-h-[80vh] w-full rounded-md object-contain"
            src={url}
          />
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
};
