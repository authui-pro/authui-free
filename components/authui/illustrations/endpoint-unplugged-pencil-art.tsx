import type { ComponentProps } from "react"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 8ae7500f · MIT License · https://authui.pro/license

/** A pencil sketch of a server rack with its cable pulled out, the plug lying on the floor. */
export function EndpointUnpluggedPencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={176}
        height={110}
        viewBox="0 0 160 100"
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        <path
          d="M96.4 16.6C108 16.2 120 16.8 134.2 16.4C134.8 40 134.4 64 135 86.8C122 87.4 108 86.8 96.8 87.2C96.2 64 96.8 40 96.4 16.6Z"
          strokeOpacity={0.65}
        />
        <path
          d="M98.6 19C110 18.6 121 19.2 131.8 18.8M132.6 21C132.8 42 132.4 64 133 84.4"
          strokeOpacity={0.25}
        />
        <path
          d="M100.6 32.4C110 32 120 32.6 130.4 32.2M100.8 48.2C110 47.8 120 48.4 130.6 48M100.4 66.4C110 66 120 66.6 130.2 66.2"
          strokeOpacity={0.45}
        />
        <path
          d="M104.4 25.4h.4M110.2 25.2h.4M104.6 40.4h.4M104.2 57.8h.4"
          strokeWidth={2.6}
          strokeOpacity={0.6}
        />
        <path
          d="M115.6 25.6C119 25.2 123 25.6 126.4 25.2M115.4 40.6C119 40.2 123 40.6 126.6 40.2M115.8 57.6C119 57.2 123 57.6 126.2 57.4"
          strokeOpacity={0.3}
        />
        <path
          d="M88.6 51.2C91 51 93.4 51.2 96.2 51M88.8 59.4C91 59.2 93.6 59.4 96.4 59.2M88.4 51.2C88.2 54 88.6 56.8 88.8 59.4"
          strokeOpacity={0.6}
        />
        <path d="M10.6 84.4C22 85 30 80 36.4 72.6C41 67.4 45 64.8 50.6 64.4" strokeOpacity={0.6} />
        <path d="M12.4 86.6C24 86.8 31.6 82 38.2 74.6" strokeOpacity={0.22} />
        <path
          d="M50.4 57.2C55 57 60 57.4 64.6 57.2C65 61 64.8 66 65 70.2C60 70.6 55 70.2 50.8 70.4C50.4 66 50.8 61 50.4 57.2Z"
          strokeOpacity={0.7}
        />
        <path
          d="M65 60.6C67.6 60.4 70 60.8 72.4 60.6M65.2 66.8C67.8 66.6 70.2 67 72.6 66.8"
          strokeOpacity={0.65}
        />
        <path d="M76.6 52.4L79.4 47.6M80.4 63.4L84.8 63.2M76.8 74.6L79.6 79" strokeOpacity={0.4} />
        <path d="M6.4 89.6C50 88.8 100 90.6 150.4 89.2" strokeOpacity={0.45} />
        <path d="M14 91.6C56 91 98 92.2 142.4 91.2" strokeOpacity={0.18} />
      </DataPencil>
    </SceneRoot>
  )
}
