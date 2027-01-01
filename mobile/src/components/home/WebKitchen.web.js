import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { HOME_RECIPES } from "../../content/homeRecipes";
import { getProductLineByKey } from "../../content/zeevanCatalogContent";
import { recipeCollection } from "../../utils/homeStorefront";
import { useTheme } from "../../context/ThemeContext";
import { StoreLink } from "../kankreg/StoreLink";
import { Sprig } from "./PantryMarks.web";
import "./kitchenStyles.web";

function DishPhoto({ recipe, small = false }) {
  return (
    <img src={"/atelier/recipe-" + recipe.id + (small ? "-small" : "") + ".webp"} alt=""
      width={small ? 240 : 762} height={small ? 160 : 508} loading="lazy" decoding="async" />
  );
}

function RecipeTime({ recipe }) {
  return (
    <span className="zk-time">
      <Ionicons name="time-outline" size={16} color="currentColor" />
      {recipe.minutes} min <i aria-hidden="true" /> Serves {recipe.serves}
    </span>
  );
}

function RecipeDialog({ recipe, products, navigation, onClose }) {
  const modal = useRef(null);
  const focused = useIsFocused();
  const { isDark } = useTheme();
  const pill = recipeCollection(products, recipe.line);
  useEffect(() => {
    const dialog = modal.current;
    if (focused) dialog.showModal();
    else dialog.close();
  }, [focused]);

  return createPortal(
    <dialog className="zk-dialog" data-dark={isDark} ref={modal} onClose={onClose}
      aria-labelledby="zk-recipe-title" onClick={e => { if (e.target === modal.current) modal.current.close(); }}>
      <div className="zk-book">
        <button type="button" className="zk-close" aria-label="Close recipe" onClick={() => modal.current.close()}>
          <Ionicons name="close-outline" size={26} color="currentColor" />
        </button>
        <div className="zk-scroll">
          <div className="zk-cover"><DishPhoto recipe={recipe} /></div>
          <article>
            <span className="zk-label"><Sprig />Zeevan kitchen</span>
            <h2 id="zk-recipe-title">{recipe.title}</h2>
            <RecipeTime recipe={recipe} />
            <h3>Ingredients</h3>
            <ul>{recipe.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
            <h3>Method</h3>
            <ol>{recipe.steps.map((item) => <li key={item}>{item}</li>)}</ol>
            {pill && (
              <StoreLink href={"/shop?pill=" + encodeURIComponent(pill)} onNavigate={() => {
                modal.current.close();
                navigation.navigate("Shop", { pill });
              }}>
                Shop {pill.toLowerCase()} <Ionicons name="arrow-forward" size={18} color="currentColor" />
              </StoreLink>
            )}
          </article>
        </div>
      </div>
    </dialog>,
    document.body
  );
}

// The hero and the recipe list open the same reading view. Keep the chosen dish stable
// even if the banner finishes a pending image transition while the dialog is open.
export function RecipeButton({ recipe, navigation, products, variant = "row" }) {
  const [openRecipe, setOpenRecipe] = useState(null);
  const hero = variant === "hero";
  return (
    <>
      <button type="button" className={"zk-dish zk-" + variant} aria-haspopup="dialog"
        aria-label={"View recipe for " + recipe.title + ", " + recipe.minutes + " minutes"}
        onClick={() => setOpenRecipe(recipe)}>
        <span className="zk-photo"><DishPhoto recipe={recipe} small={variant !== "feature"} /></span>
        <span className="zk-copy">
          <span className="zk-line">{hero ? "View recipe" : "With " + getProductLineByKey(recipe.line).shopPill.toLowerCase()}</span>
          <span className="zk-name">{recipe.title}</span>
          {!hero && <RecipeTime recipe={recipe} />}
        </span>
        <span className="zk-arrow" aria-hidden="true">
          <Ionicons name="arrow-forward" size={hero ? 17 : 21} color="currentColor" />
        </span>
      </button>
      {openRecipe && <RecipeDialog recipe={openRecipe} products={products} navigation={navigation}
        onClose={() => setOpenRecipe(null)} />}
    </>
  );
}

export default function WebKitchen({ navigation, products }) {
  const { isDark } = useTheme();
  return (
    <section className="zk-kitchen" data-dark={isDark} aria-labelledby="zk-kitchen-title">
      <div className="zk-inner">
        <span className="zk-label"><Sprig />Recipes</span>
        <h2 id="zk-kitchen-title">From the Zeevan kitchen</h2>
        <div className="zk-menu">
          {HOME_RECIPES.map((recipe, i) => (
            <RecipeButton key={recipe.id} variant={i === 0 ? "feature" : "row"}
              recipe={recipe} navigation={navigation} products={products} />
          ))}
        </div>
      </div>
    </section>
  );
}
