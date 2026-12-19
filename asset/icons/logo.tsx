import { FC, SVGProps } from "react";

type LogoIconProps = SVGProps<SVGSVGElement> & {
  /** Logo height in px. Width scales automatically. */
  size?: number;
};

const RATIO = 3605 / 750; // viewBox width / height

export const LogoIcon: FC<LogoIconProps> = ({ size = 15, fill = "#214e3c", ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="70 -735 3605 750"
    height={size}
    width={Math.round(size * RATIO)}
    role="img"
    aria-label="bookshr"
    {...props}
  >
    <path
      fill={fill}
      d="M340 10c108 0 191-78 191-224v-70c0-146-83-224-191-224-66 0-117 27-144 83v-296.6L136-628l-60-93.6V0h120v-72c26 51 73 82 144 82M305-95c-67 0-109-47-109-122v-61c0-83 41-125 106-125 72 0 105 49 105 125v59c0 75-33 124-102 124M2101 0h152l-207-296 177-202h-139l-182 210v-442h-120V0h120v-133l63-71Zm397-416c59 0 83 23 88 71h119c-6-105-68-163-208-163-129 0-193 60-193 152 0 89 49 127 146 145l74 14c55 11 71 22 71 59s-22 57-85 57c-68 0-96-24-105-76h-114c13 114 86 167 217 167 139 0 208-51 208-154 0-87-42-122-162-146l-64-12c-47-10-65-23-65-59s20-55 73-55m439 143c0-87 48-130 106-130 63 0 89 35 89 106V0h121v-330c0-117-61-178-164-178-66 0-119 30-152 97v-319h-120V0h120Zm563 17c0-91 58-132 138-132h31v-120h-24c-63 0-112 31-145 95v-85h-120V0h120Z"
    />
    <path
      fill="none"
      stroke="#d4573b"
      strokeLinecap="round"
      strokeWidth={118}
      d="M829.8-49.8a168.5 200 0 1 1 181.6-171.4m436.8-227a168.5 200 0 1 1-181.6 171.4"
    />
    <path
      fill="#d4573b"
      stroke="#d4573b"
      strokeLinejoin="round"
      strokeWidth={33}
      d="m998.2-109.8-92.3-123.9 210.9 25Zm281.6-278.4 92.3 123.9-210.9-25Z"
    />
  </svg>
);