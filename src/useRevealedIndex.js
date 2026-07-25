import { useState } from "react";

// Tracks which club icon in a list is currently pinned open (tap-to-reveal on
// touch devices). Returns props to spread onto each <ClubIcon />.
export function useRevealedIndex() {
  const [revealedIndex, setRevealedIndex] = useState(null);

  return function revealProps(index) {
    return {
      pinned: revealedIndex === index,
      onClick: () => setRevealedIndex(revealedIndex === index ? null : index),
    };
  };
}
