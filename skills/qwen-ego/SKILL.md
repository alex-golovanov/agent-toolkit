---
name: qwen-ego
description: Create images and Wan videos in Qwen Chat through Ego. Use for preparing or submitting a Qwen generation, attaching references, reviewing an existing generation, or downloading its result.
---

# Qwen Chat through Ego

Open the authorized Qwen Chat tab at `https://chat.qwen.ai/` in Ego. Wan is a model in the Qwen Chat
video composer. Start with `ego-browser skill` for the installed browser controls and follow its
TaskSpace and user-control rules.

Reuse the requested conversation when revising or checking a run. For a fresh draft, use **New
Chat** in Qwen. Check the composer again after switching chats because Qwen can reset the generation
model and settings. Preserve any unrelated draft and stay within the authorized tab and login. Wait
for any startup splash to clear before interacting, and verify the host is `chat.qwen.ai` before
uploading or sending.

## Prepare and submit

- **Images** use [the Create Image workflow](references/images.md).
- **Videos** use [the Create Video workflow](references/videos.md).
- Read the live menus and labels before acting. Verify model, mode, aspect ratio, duration and
  resolution as applicable, the names, order, and upload state of all attachments, the exact prompt,
  and any charge shown by Qwen.
- Honor the user's current permissions. A request to prepare or show a draft leaves it unsubmitted.
  Use existing authorization for Qwen images when it covers the selected model and source assets.
  For priced runs apply the user's approval rules to the amount and scope shown in the composer.
  Apply separate authorization to Wan video credits.
- Follow project prompt requirements. When the project requires an exact prompt record, save the
  submitted text in Markdown and show it in a fenced `text` block before submitting.
- Click the composer **Send** once per authorized run. Record the conversation URL and acceptance
  state when a limit applies. If a click or connection is ambiguous, inspect the existing
  conversation for acceptance before taking any further action. Respect the approved submission and
  retry limits.

## Follow through

1. Monitor the response in the same conversation. A placeholder can stay visible for several
   minutes. Identify the response following the exact prompt and attachments for this run. If the
   chat opens at the home view, find it through **Search Chats** with a distinctive phrase from the
   prompt.
2. Use **Download** on the identified response. Controls can appear on hover or next to the
   response. Start Ego's download wait before clicking, then save the file using the download
   object's `saveAs` method. Keep the provider download and save any project-format conversion
   separately.
3. Check the actual downloaded file and the requested visual result. For a record of the process,
   capture the composer, acceptance, and completed response within the task tab. Keep credit
   balances or personal details out of shared captures.
4. Follow Ego's completion and user-control instructions. Leave the relevant chat or draft open when
   the user needs to review or continue it.
