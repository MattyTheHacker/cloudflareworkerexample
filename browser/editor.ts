import "@github/markdown-toolbar-element";
import { micromark } from "micromark";

const find = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;

const body = find<HTMLTextAreaElement>("body");
const imageInput = find<HTMLInputElement>("image-input");
const addImageButton = find<HTMLButtonElement>("add-image");
const previewButton = find<HTMLButtonElement>("show-preview");
const publishButton = find<HTMLButtonElement>("publish");
const preview = find("preview");

async function uploadImage(image: File) {
  const description = prompt(
    "Describe this image for people who can't see it:",
  )?.trim();
  if (!description) return;

  const response = await fetch("/admin/images", {
    method: "POST",
    body: image,
  }).catch(() => undefined);
  if (!response?.ok) {
    alert(
      "That image couldn't be uploaded. Check it's a photo under 20 MB and try again.",
    );
    return;
  }

  const escapedDescription = description.replace(/[\\[\]]/g, "\\$&");
  body.setRangeText(
    `\n\n![${escapedDescription}](${await response.text()})\n`,
    body.selectionEnd,
    body.selectionEnd,
    "end",
  );
  body.focus();
}

function setUploading(uploading: boolean) {
  addImageButton.disabled = uploading;
  publishButton.disabled = uploading;
  addImageButton.textContent = uploading ? "Uploading…" : "Add image";
}

addImageButton.addEventListener("click", () => imageInput.click());

imageInput.addEventListener("change", async () => {
  const [image] = imageInput.files ?? [];
  if (!image) return;
  imageInput.value = "";
  setUploading(true);
  await uploadImage(image).finally(() => setUploading(false));
});

previewButton.addEventListener("click", () => {
  preview.innerHTML = micromark(body.value);
});
