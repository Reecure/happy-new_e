import { useCallback, useState } from "react";
import type { MouseEvent } from "react";
import { Snowfall } from "react-snowfall";
import { DecorateTree } from "./components/DecorateTree";
import { StickerWall } from "./components/StickerWall";
import { CaseRoulette } from "./components/case/CaseRoulette";
import { GiftBox } from "./components/case/GiftBox";
import { CASE_ITEMS, TEASE, WINNER } from "./components/case/items";
import { INTRO_IMAGES, JOKE_IMAGES, STICKER_SLIDE_IMAGES } from "./components/recap/assets";
import { RecapRing } from "./components/recap/RecapRing";
import { RECAP, SLIDES } from "./components/recap/slides";
import { StoryPlayer } from "./components/recap/StoryPlayer";
import tree from "./asets/christmas-tree.jpg";
import "./components/case/case.css";

type GiftState = "hidden" | "ready" | "opened";

const SEEN_KEY = "recap-seen";

const readSeen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};

const writeSeen = () => {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    return;
  }
};

export default function App() {
  const [gift, setGift] = useState<GiftState>("hidden");
  const [isCaseVisible, setCaseVisible] = useState(false);
  const [isCaseDone, setCaseDone] = useState(false);
  const [recapSeen, setRecapSeen] = useState(readSeen);
  const [isRecapOpen, setRecapOpen] = useState<boolean>(RECAP.autoOpen);

  const handleStarPlaced = useCallback(() => setGift((g) => (g === "hidden" ? "ready" : g)), []);

  const handleGiftOpen = useCallback(() => {
    setGift("opened");
    setCaseVisible(true);
  }, []);

  const closeRecap = useCallback(() => {
    setRecapOpen(false);
    setRecapSeen(true);
    writeSeen();
  }, []);

  const handleCaseBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (isCaseDone && e.target === e.currentTarget) setCaseVisible(false);
  };

  return (
    <>
      <StickerWall />
      <Snowfall />
      <RecapRing
        label={RECAP.label}
        segments={SLIDES.length}
        cover={INTRO_IMAGES[0] ?? STICKER_SLIDE_IMAGES[0]}
        seen={recapSeen}
        onOpen={() => setRecapOpen(true)}
      />
      <DecorateTree
        photoSrc={tree}
        onStarPlaced={handleStarPlaced}
        stageAside={gift !== "hidden" && <GiftBox opened={gift === "opened"} onOpen={handleGiftOpen} />}
      />
      {gift === "opened" && (
        <div
          className={`case-screen${isCaseVisible ? "" : " is-hidden"}${isCaseDone ? " is-closable" : ""}`}
          onClick={handleCaseBackdrop}
        >
          <CaseRoulette pool={CASE_ITEMS} winner={WINNER} tease={TEASE} onFinish={() => setCaseDone(true)} />
        </div>
      )}
      {isRecapOpen && (
        <StoryPlayer
          slides={SLIDES}
          introImages={INTRO_IMAGES}
          stickerSlideImages={STICKER_SLIDE_IMAGES}
          jokeImages={JOKE_IMAGES}
          onClose={closeRecap}
        />
      )}
    </>
  );
}
