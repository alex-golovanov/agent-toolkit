# Create images

1. In the Qwen Chat composer, open the plus menu (**Select Mode**) and choose **Create Image**.
2. Open the image model menu. Select the requested model, such as **Qwen-Image 3.0** or **Qwen-Image 3.0 Pro**. Pick the requested aspect ratio. Check **Auto** after switching models because the switch can reset the ratio.
3. For image inputs, open the plus menu again and choose **Upload attachment**. Start Ego's `waitForFileChooser` before clicking the upload item, then use `setFiles` with the authorized absolute paths. Verify the thumbnails before referring to their order in the prompt.
4. Fill the image prompt and check **Send** and any price or upgrade prompt. Wait for the new result to finish and download its full-size original. The preview can be substantially smaller than the download.

## Keep the reference usable

- Use the user's approved art as the appearance source. When relative scale, composition, or uncut edges matter, provide an image showing the intended arrangement with a visible safety margin. Use the actual ratio when known. Close-up appearance references often portray subjects at similar sizes and are weak scale guides.
- Review both subjects in the downloaded image, including their outermost features. Compare the full-resolution image against the layout.
- For an opaque card, preserve the native background in any working copy. For a transparency request, inspect pixel alpha in the download. An RGBA file can still have alpha 255 everywhere. When the prompt specified an opaque solid-color fallback and the result is suitable for extraction, keep the native download and verify the derived alpha over light and dark backgrounds.
