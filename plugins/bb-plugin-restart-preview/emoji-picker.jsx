import { experimental_Icon as Icon, useComposer } from "@get-bb/plugin-sdk/app";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";

import "./emoji-picker.css";

const pickerId = "emoji-picker";
const icon = "restart-preview/smile";
const columns = 8;
const promptboxSelector = "[data-promptbox]";
const editorSelector = "[data-promptbox-editor-content] [contenteditable]";
const pickerSelector = "[data-restart-preview-emoji-picker]";
const triggerSelector = "[data-restart-preview-emoji-trigger]";

const emojis = [
  ["😀", "Grinning face", "smile happy"],
  ["😂", "Face with tears of joy", "laugh lol cry"],
  ["🙂", "Slightly smiling face", "smile happy"],
  ["😉", "Winking face", "wink"],
  ["😍", "Smiling face with heart-eyes", "love"],
  ["🤔", "Thinking face", "hmm"],
  ["😅", "Grinning face with sweat", "relief laugh"],
  ["😭", "Loudly crying face", "sad sob"],
  ["👍", "Thumbs up", "approve yes +1"],
  ["👎", "Thumbs down", "disapprove no -1"],
  ["🙌", "Raising hands", "hooray"],
  ["🙏", "Folded hands", "thanks please pray"],
  ["❤️", "Red heart", "love"],
  ["🎉", "Party popper", "celebrate tada confetti"],
  ["🔥", "Fire", "hot lit"],
  ["✨", "Sparkles", "magic"],
  ["✅", "Check mark button", "done yes pass tick"],
  ["❌", "Cross mark", "no cancel fail x"],
  ["👀", "Eyes", "look"],
  ["🚀", "Rocket", "launch ship"],
  ["💡", "Light bulb", "idea"],
  ["😎", "Smiling face with sunglasses", "cool"],
  ["💯", "Hundred points", "100 perfect"],
  ["🤝", "Handshake", "deal agreement"],
  ["😄", "Smiling face", "grin happy"],
  ["🤣", "Rolling on the floor laughing", "rofl lol"],
  ["😊", "Smiling face with smiling eyes", "blush happy"],
  ["🙃", "Upside-down face", "silly sarcasm"],
  ["🥰", "Smiling face with hearts", "love"],
  ["😘", "Face blowing a kiss"],
  ["😋", "Face savoring food", "yum"],
  ["🤓", "Nerd face", "glasses"],
  ["🤩", "Star-struck", "excited"],
  ["🥳", "Partying face", "celebrate party"],
  ["😏", "Smirking face", "smirk"],
  ["🫡", "Saluting face", "salute"],
  ["🤫", "Shushing face", "quiet hush"],
  ["🤐", "Zipper-mouth face", "quiet"],
  ["😐", "Neutral face"],
  ["🙄", "Face with rolling eyes", "eye roll"],
  ["😬", "Grimacing face", "awkward"],
  ["😮", "Face with open mouth", "surprised wow"],
  ["😳", "Flushed face", "embarrassed"],
  ["🥹", "Face holding back tears", "touched"],
  ["🥺", "Pleading face", "puppy eyes"],
  ["😢", "Crying face", "sad tear"],
  ["😤", "Face with steam from nose", "angry"],
  ["😡", "Enraged face", "angry mad"],
  ["🤯", "Exploding head", "mind blown"],
  ["🫠", "Melting face", "melt"],
  ["😴", "Sleeping face", "tired zzz"],
  ["🙈", "See-no-evil monkey", "hide"],
  ["💀", "Skull", "dead"],
  ["👋", "Waving hand", "hello goodbye"],
  ["👏", "Clapping hands", "clap applause"],
  ["💪", "Flexed biceps", "strong muscle"],
  ["👌", "OK hand", "okay"],
  ["✌️", "Victory hand", "peace"],
  ["🤞", "Crossed fingers", "luck"],
  ["🫶", "Heart hands", "love"],
  ["👊", "Oncoming fist", "fist bump"],
  ["🥊", "Boxing glove", "punch boxing"],
  ["🧡", "Orange heart", "love"],
  ["💛", "Yellow heart", "love"],
  ["💚", "Green heart", "love"],
  ["💙", "Blue heart", "love"],
  ["💜", "Purple heart", "love"],
  ["🖤", "Black heart", "love"],
  ["🤍", "White heart", "love"],
  ["💔", "Broken heart", "sad"],
  ["⭐", "Star", "favorite"],
  ["🎊", "Confetti ball", "party celebrate"],
  ["🧠", "Brain", "think"],
  ["🏆", "Trophy", "win"],
  ["🐛", "Bug", "debug"],
  ["🔧", "Wrench", "fix tools"],
  ["⚙️", "Gear", "settings"],
  ["📌", "Pushpin", "pin"],
  ["📝", "Memo", "note"],
  ["📎", "Paperclip", "attachment"],
  ["🔗", "Link", "chain"],
  ["🔍", "Magnifying glass", "search"],
  ["💬", "Speech balloon", "chat comment"],
  ["☕", "Hot beverage", "coffee tea"],
  ["🍕", "Pizza", "food"],
  ["👻", "Ghost", "boo"],
  ["🦄", "Unicorn"],
  ["❓", "Question mark", "help"],
  ["❗", "Exclamation mark", "important"],
  ["⚠️", "Warning", "caution alert"],
  ["⏳", "Hourglass not done", "waiting time"],
  ["🔒", "Locked", "lock security"],
  ["🎯", "Bullseye", "target goal"],
  ["🧪", "Test tube", "experiment"],
  ["🐈", "Cat"],
  ["🌈", "Rainbow"],
  ["🌍", "Globe showing Europe and Africa", "earth world"],
];

export function openEmojiPicker({ composer }) {
  if (!composer.experimental_openPopup(pickerId)) {
    toast.error("The emoji picker is unavailable in this composer.");
  }
}

function EmojiButton() {
  const composer = useComposer();

  return (
    <button
      type="button"
      title="Insert emoji"
      aria-label="Insert emoji"
      aria-haspopup="dialog"
      data-restart-preview-emoji-trigger=""
      className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-md px-2 text-muted-foreground hover:bg-state-hover hover:text-foreground active:bg-state-active focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring max-md:pointer-coarse:h-10 max-md:pointer-coarse:px-3"
      onMouseDown={(event) => {
        if (event.button === 0) event.preventDefault();
      }}
      onClick={(event) => {
        const promptbox = event.currentTarget.closest(promptboxSelector);
        if (promptbox?.querySelector(pickerSelector) && composer.experimental_closePopup()) return;
        openEmojiPicker({ composer });
      }}
    >
      <Icon name={icon} className="size-4" aria-hidden="true" />
    </button>
  );
}

function EmojiPicker() {
  const composer = useComposer();
  const searchId = useId();
  const picker = useRef(null);
  const searchField = useRef(null);
  const buttons = useRef([]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = emojis.filter((entry) => {
    const searchable = entry.join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });

  useEffect(() => {
    const popup = picker.current?.closest("[data-promptbox-typeahead-menu]");
    const promptbox = popup?.closest(promptboxSelector);
    if (!promptbox) return;

    // BB already handles clicks outside the composer and outside its mobile drawer.
    function dismissFromComposer(event) {
      if (!popup.contains(event.target) && !event.target.closest?.(triggerSelector)) {
        composer.experimental_closePopup();
      }
    }

    promptbox.addEventListener("pointerdown", dismissFromComposer);
    return () => promptbox.removeEventListener("pointerdown", dismissFromComposer);
  }, [composer]);

  function insertEmoji(glyph, control) {
    const { ownerDocument } = control;
    const view = ownerDocument.defaultView;
    if (!view) return composer.insert(glyph);
    const focusScope = control.closest(promptboxSelector) ?? ownerDocument;
    const panel = picker.current;
    let focusToRestore;

    // BB focuses the editor when inserting at the caret, and its focus handler dismisses the picker.
    function ignoreInsertionFocus(event) {
      if (!control.isConnected || !event.target.matches?.(editorSelector)) return;
      event.stopImmediatePropagation();

      const previous = event.relatedTarget;
      focusToRestore = previous && panel?.contains(previous) ? previous : control;
    }

    focusScope.addEventListener("focus", ignoreInsertionFocus, true);
    try {
      composer.insert(glyph);
    } finally {
      view.requestAnimationFrame(() => {
        focusScope.removeEventListener("focus", ignoreInsertionFocus, true);
        if (focusToRestore?.isConnected && ownerDocument.activeElement?.matches(editorSelector)) {
          focusToRestore.focus({ preventScroll: true });
        }
      });
    }
  }

  function handleSearchKey(event) {
    if (event.nativeEvent.isComposing || results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      buttons.current[active]?.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      insertEmoji(results[active][0], event.currentTarget);
    }
  }

  function handleEmojiKey(event, index) {
    const last = results.length - 1;
    let next;
    switch (event.key) {
      case "ArrowLeft":
        next = Math.max(0, index - 1);
        break;
      case "ArrowRight":
        next = Math.min(last, index + 1);
        break;
      case "ArrowUp":
        if (index < columns) {
          event.preventDefault();
          searchField.current?.focus();
          return;
        }
        next = index - columns;
        break;
      case "ArrowDown":
        next = Math.min(last, index + columns);
        break;
      default:
        return;
    }
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  return (
    <div ref={picker} data-restart-preview-emoji-picker="" className="p-2">
      <label htmlFor={searchId} className="sr-only">
        Search emoji
      </label>
      <input
        ref={searchField}
        id={searchId}
        type="search"
        placeholder="Search emoji"
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
          setActive(0);
        }}
        onKeyDown={handleSearchKey}
        className="mb-2 h-8 w-full rounded-md border border-border bg-background px-2 text-base outline-none focus-visible:border-ring md:text-sm"
      />
      {results.length ? (
        <div className="grid max-h-[min(13rem,40dvh)] grid-cols-8 gap-0.5 overflow-y-auto overscroll-contain p-0.5">
          {results.map(([glyph, name], index) => (
            <button
              key={glyph}
              ref={(button) => {
                buttons.current[index] = button;
              }}
              type="button"
              title={name}
              aria-label={name}
              tabIndex={active === index ? 0 : -1}
              onFocus={() => setActive(index)}
              onKeyDown={(event) => handleEmojiKey(event, index)}
              onClick={(event) => insertEmoji(glyph, event.currentTarget)}
              className="grid min-h-8 min-w-0 cursor-pointer place-items-center rounded-md text-xl leading-none hover:bg-state-hover active:bg-state-active focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring max-md:pointer-coarse:min-h-9"
            >
              {glyph}
            </button>
          ))}
        </div>
      ) : (
        <p role="status" className="px-2 py-3 text-sm text-muted-foreground">
          No matching emoji
        </p>
      )}
    </div>
  );
}

export const emojiCustomization = {
  id: pickerId,
  actions: [{ id: "insert-emoji", component: EmojiButton }],
  experimental_popups: [{ id: pickerId, label: "Insert emoji", component: EmojiPicker }],
  plusMenu: [{ id: "insert-emoji", label: "Insert emoji", icon, run: openEmojiPicker }],
};
