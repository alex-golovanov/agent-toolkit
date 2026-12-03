import { experimental_Icon as Icon, useComposer } from "@get-bb/plugin-sdk/app";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";

import { emojiCategories } from "./emoji-catalog.js";
import "./emoji-picker.css";

const pickerId = "emoji-picker";
const icon = "restart-preview/smile";
const columns = 8;
const allEmojis = emojiCategories.flatMap(({ emojis }) => emojis);
const promptboxSelector = "[data-promptbox]";
const editorSelector = "[data-promptbox-editor-content] [contenteditable]";
const pickerSelector = "[data-restart-preview-emoji-picker]";
const triggerSelector = "[data-restart-preview-emoji-trigger]";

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
  const grid = useRef(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(emojiCategories[0]);
  const [active, setActive] = useState(0);
  const search = query.toLowerCase().trim();
  const terms = search.split(/\s+/);
  const results = search
    ? allEmojis.filter((entry) => {
        const searchable = entry.join(" ").toLowerCase();
        return terms.every((term) => searchable.includes(term));
      })
    : category.emojis;

  function resetResults() {
    setActive(0);
    if (grid.current) grid.current.scrollTop = 0;
  }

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

  function handlePickerKey(event) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    event.stopPropagation();
    composer.experimental_closePopup();
  }

  function handleSearchKey(event) {
    if (event.key !== "ArrowDown" || event.nativeEvent.isComposing || results.length === 0) return;
    event.preventDefault();
    buttons.current[active]?.focus();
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
    <div
      ref={picker}
      data-restart-preview-emoji-picker=""
      className="p-2"
      onKeyDownCapture={handlePickerKey}
    >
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
          resetResults();
        }}
        onKeyDown={handleSearchKey}
        className="mb-2 h-8 w-full rounded-md border border-border bg-background px-2 text-base outline-none focus-visible:border-ring md:text-sm"
      />
      <div
        role="group"
        aria-label="Emoji categories"
        className="mb-2 flex flex-wrap gap-0.5 border-b border-border pb-1.5"
      >
        {emojiCategories.map((group) => (
          <button
            key={group.name}
            type="button"
            aria-pressed={!search && group === category}
            className="min-h-7 cursor-pointer rounded-md px-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground hover:bg-state-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring aria-pressed:bg-state-active aria-pressed:text-foreground max-md:pointer-coarse:min-h-9"
            onClick={() => {
              setCategory(group);
              setQuery("");
              resetResults();
            }}
          >
            {group.name}
          </button>
        ))}
      </div>
      {results.length ? (
        <div
          ref={grid}
          role="group"
          aria-label={search ? "Emoji search results" : category.name}
          className="grid max-h-[min(13rem,40dvh)] grid-cols-8 gap-0.5 overflow-y-auto overscroll-contain p-0.5"
        >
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
