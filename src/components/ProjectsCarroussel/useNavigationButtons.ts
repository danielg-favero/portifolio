import { useCallback, useEffect, useState } from "react";

import { EmblaCarouselType } from "embla-carousel";

type UseNavigationButtonsType = {
  prevBtnDisabled: boolean;
  nextBtnDisabled: boolean;
  onPrevButtonClick: () => void;
  onNextButtonClick: () => void;
  selectedIndex: number;
  slideCount: number;
  hasMoved: boolean;
};

export const useNavigationButtons = (
  emblaApi: EmblaCarouselType | undefined
): UseNavigationButtonsType => {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [slideCount, setSlideCount] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);

  const onPrevButtonClick = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const onNextButtonClick = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const sync = useCallback((api: EmblaCarouselType) => {
    setPrevBtnDisabled(!api.canScrollPrev());
    setNextBtnDisabled(!api.canScrollNext());
    setSelectedIndex(api.selectedScrollSnap());
    setSlideCount(api.slideNodes().length);
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = (api: EmblaCarouselType) => {
      sync(api);
      setHasMoved(true);
    };

    sync(emblaApi);
    emblaApi.on("reInit", sync).on("select", onSelect);

    return () => {
      emblaApi.off("reInit", sync).off("select", onSelect);
    };
  }, [emblaApi, sync]);

  return {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
    selectedIndex,
    slideCount,
    hasMoved,
  };
};
