"use client";

import { useState } from "react";

export function useFileDrop(onFile: (file: File) => void) {
  const [dragging, setDragging] = useState(false);

  return {
    dragging,
    bind: {
      onDragOver: (event: React.DragEvent) => {
        event.preventDefault();
        setDragging(true);
      },
      onDragLeave: () => setDragging(false),
      onDrop: (event: React.DragEvent) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files?.[0];
        if (file) onFile(file);
      }
    }
  };
}
