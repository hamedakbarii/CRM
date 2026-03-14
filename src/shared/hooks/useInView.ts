import { useState, useEffect, useRef, RefObject } from "react";

/**
 * A custom React hook that tracks the intersection of a component with the viewport.
 *
 * @param {IntersectionObserverInit} [options] - Options for the IntersectionObserver.
 * @returns {[RefObject<T | null>, boolean]} - A tuple containing the ref and the `inView` boolean status.
 */
export function useInView<T extends HTMLElement>(
  options?: IntersectionObserverInit
): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null); // Corrected: T | null is used for useRef
  const [inView, setInView] = useState<boolean>(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    }, options);

    const currentRef = ref.current;

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [options]);

  return [ref, inView];
}
