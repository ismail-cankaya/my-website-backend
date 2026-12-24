import type { MediaKind } from "../../generated/prisma/client.js";

export type { MediaKind };

// One uploaded file, as the admin panel sees it. Pictures have a size; documents do not.
export type MediaItem = {
  id: string;
  kind: MediaKind;
  name: string;
  width: number | null;
  height: number | null;
  byteSize: number;
  createdAt: string;
};
