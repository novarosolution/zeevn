import React, { useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { FilmButton } from "../home/StoreFilms";
import { films, packScene, scenePhoto } from "../../content/storeMedia";
import { PRODUCT_SCREEN } from "../../content/appContent";
import { pantryImages } from "../../content/pantryImages";
import { getProductThumbImageUri, resolveBundledModuleSrc } from "../../utils/image";

export default function ProductGallery({ product, line, heroImageUri, imageFailed, onHeroImageError,
  galleryImages, selectedImage, onSelectImage, isComingSoon, selectedVariantLabel }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const scene = packScene(product, selectedVariantLabel || product.unit);
  const isGhee = scene.startsWith("ghee");
  const [chosen, setChosen] = useState(scene ? "cover" : "pack");
  const [broken, setBroken] = useState([]);
  const ingredient = line && resolveBundledModuleSrc(pantryImages[line.key]);
  const photos = [
    scene && { id: "cover", src: scenePhoto(scene), thumb: scenePhoto(scene, true), alt: product.name },
    ...galleryImages.map((url, i) => (i === 0 && scene.endsWith("-500")) ? null : ({
      id: i ? "pack-" + i : "pack", url, thumb: getProductThumbImageUri(url),
      alt: product.name + (i ? " · Photo " + (i + 1) : " packaging"),
    })),
    ingredient && { id: "texture", src: ingredient, alt: line.label + " up close" },
    isGhee && { id: "rotli", src: scenePhoto("rotli"), thumb: scenePhoto("rotli", true),
      alt: "Golden ghee drizzled over fresh rotlis" },
  ].filter(photo => photo && !broken.includes(photo.id));

  const active = photos.find(photo => photo.id === chosen) || photos[0];
  const source = active?.url
    ? (active.url === selectedImage && !imageFailed ? heroImageUri : active.thumb)
    : active?.src;
  const select = (photo) => {
    if (photo.url) onSelectImage(photo.url);
    setChosen(photo.id);
  };
  const step = (direction) => {
    if (photos.length > 1 && !isComingSoon) {
      select(photos[(photos.indexOf(active) + photos.length + direction) % photos.length]);
    }
  };
  const keyDown = (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  };
  const swipe = {
    onTouchStart(event) { touch.current = event.touches.length === 1 ? event.touches[0] : null; },
    onTouchCancel() { touch.current = null; },
    onTouchEnd(event) {
      if (!touch.current || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - touch.current.clientX;
      const dy = event.changedTouches[0].clientY - touch.current.clientY;
      if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
      touch.current = null;
    },
  };

  return (
    <div className="zpd-gallery" data-line={line?.key} onKeyDown={keyDown}>
      <div className="zpd-frame">
        {source ? (
          <button type="button" className="zpd-photo" data-scene={!active.url} disabled={isComingSoon}
            aria-label={"Enlarge photo of " + active.alt} onClick={() => dialog.current.showModal()} {...swipe}>
            <img key={active.id} src={source} alt={active.alt} fetchPriority="high" draggable={false}
              onError={() => {
                if (active.url && !imageFailed && active.url === selectedImage) onHeroImageError();
                else setBroken(previous => [...previous, active.id]);
              }} />
            {!isComingSoon && <span><Ionicons name="expand-outline" size={20} color="currentColor" /></span>}
          </button>
        ) : <span>{PRODUCT_SCREEN.heroImageUnavailable}</span>}
        {product.badgeText && !product.isLocalDemo && <span className="zpd-badge">{product.badgeText}</span>}
      </div>
      {!isComingSoon && (photos.length > 1 || isGhee) && (
        <div role="group" aria-label="Product gallery" className="zpd-photos">
          {photos.map(photo => (
            <button key={photo.id} type="button" aria-label={"Show " + photo.alt}
              aria-pressed={photo === active} onClick={() => select(photo)}>
              <img src={photo.thumb || photo.src} alt="" />
            </button>
          ))}
          {isGhee && <FilmButton film={films.bilona} variant="thumb" />}
        </div>
      )}
      <dialog ref={dialog} aria-label={active?.alt || product.name} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}>
        <button type="button" aria-label="Close photo" onClick={() => dialog.current.close()}>
          <Ionicons name="close-outline" color="currentColor" size={25} />
        </button>
        {source && <img src={source} alt={active.alt} {...swipe} />}
      </dialog>
    </div>
  );
}
