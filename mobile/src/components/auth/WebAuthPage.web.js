import React, { useId, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import StoreFormPage from "../kankreg/StoreFormPage.web";
import { StoreLink } from "../kankreg/StoreLink";
import { signInParams, webHref } from "../../navigation/webPaths";
import { isLocalWebPreview } from "../../services/productService";
import "./webAuthStyles";

function AuthField({ name, label, placeholder, autoComplete, icon, field, error, clearError, hint, busy }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const secret = name === "password" || name === "confirm";
  const [value, setValue, ref] = field;
  return (
    <div className="zf-field" data-error={!!error}>
      <label htmlFor={id}>{label}</label>
      <div className="zf-input">
        <Ionicons aria-hidden name={icon} size={20} color="currentColor" />
        <input id={id} ref={ref} name={name} type={secret && !show ? "password" : name === "email" ? "email" : "text"}
          required disabled={busy} autoComplete={autoComplete} placeholder={placeholder} value={value}
          autoCapitalize={name === "name" ? "words" : "none"} spellCheck={false}
          aria-invalid={!!error} aria-describedby={error || hint ? id + "-help" : undefined}
          onChange={event => { setValue(event.target.value); clearError(); }} />
        {secret && (
          <button type="button" disabled={busy} aria-controls={id}
            aria-label={(show ? "Hide " : "Show ") + (name === "confirm" ? "confirmed password" : "password")}
            onClick={() => setShow(!show)}>
            <Ionicons name={show ? "eye-off-outline" : "eye-outline"} size={21} color="currentColor" />
          </button>
        )}
      </div>
      {error ? <span className="zf-problem" id={id + "-help"} role="alert">{error}</span>
        : hint && <small id={id + "-help"}>{hint}</small>}
    </div>
  );
}

export default function WebAuthPage({ navigation, params, fields, error, badField, clearError, busy, onSubmit, social }) {
  const register = !!fields.name;
  const next = register ? "Login" : "Register";
  const destination = signInParams(params?.returnTo, params);
  const checkout = destination?.returnTo === "Checkout";
  const accountPage = {
    Profile: "Sign in to view your profile and rewards.",
    EditProfile: "Sign in to update your contact details.",
    MyOrders: "Sign in to track deliveries and view past orders.",
    ManageAddress: "Sign in to manage your delivery address.",
  }[destination?.returnTo];
  const field = (name, label, placeholder, autoComplete, icon, hint) => (
    <AuthField {...{ name, label, placeholder, autoComplete, icon, hint, busy, clearError }}
      field={fields[name]} error={badField === name ? error : ""} />
  );
  return (
    <StoreFormPage className="zauth">
      <section className="zauth-page" data-register={register}>
        <figure>
          <img src="/atelier/meadow-1254.webp" alt="" fetchPriority="high"
            srcSet="/atelier/meadow-760.webp 760w, /atelier/meadow-1254.webp 1254w"
            sizes="(max-width: 799px) 100vw, (max-width: 1080px) and (orientation: portrait) 100vw, 55vw" />
          <figcaption>
            <span>From the fields of Gujarat</span>
            A taste of home.
          </figcaption>
        </figure>
        <div className="zauth-content">
          <div className="zauth-inner">
            <div className="zf-label">
              <Ionicons aria-hidden name={checkout ? "bag-handle-outline" : "leaf-outline"} size={19} color="currentColor" />
              {checkout ? "Checkout" : "Zeevan account"}
            </div>
            <h1>{register ? "Create account" : "Welcome back"}</h1>
            <p className="zauth-intro">{checkout
              ? (register ? "Create your account to continue to delivery and payment." : "Sign in to choose your delivery address and payment method.")
              : (register ? "Save your address and keep track of your orders." : accountPage || "Sign in to track orders and check out faster.")}</p>
            <form noValidate onSubmit={event => { event.preventDefault(); onSubmit(); }} aria-busy={busy}>
              {register && field("name", "Full name", "Your full name", "name", "person-outline")}
              {field("email", "Email address", "you@example.com", "username", "mail-outline")}
              {field("password", "Password", register ? "Create a password" : "Enter your password",
                register ? "new-password" : "current-password", "lock-closed-outline",
                register ? "Use 8+ characters with a letter, a number and no spaces." : undefined)}
              {register && field("confirm", "Confirm password", "Repeat your password", "new-password", "lock-closed-outline")}
              {error && !badField && <p role="alert" className="zf-flash">{error}</p>}
              <button type="submit" className="zf-submit" disabled={busy}>
                {register ? busy ? "Creating account…" : "Create account" : busy ? "Signing in…" : "Sign in"}
                {!busy && <span aria-hidden="true"><Ionicons name="arrow-forward" size={20} color="currentColor" /></span>}
              </button>
            </form>
            {social}
            <p className="zauth-switch">
              {register ? "Already have an account?" : "New to Zeevan?"}{" "}
              <StoreLink href={webHref(next, destination)} onNavigate={() => navigation.navigate(next, destination)}>
                {register ? "Sign in" : "Create account"}
              </StoreLink>
            </p>
            <StoreLink className="zauth-back" href={checkout ? "/cart" : "/shop"}
              onNavigate={() => navigation.navigate(checkout ? "Cart" : "Shop", {})}>
              <span aria-hidden="true"><Ionicons name="arrow-back" size={16} color="currentColor" /></span>
              {checkout ? "Back to bag" : "Continue shopping"}
            </StoreLink>
            {__DEV__ && !register && accountPage && isLocalWebPreview() &&
              <StoreLink className="zauth-back" href={webHref(destination.returnTo) + "?preview=account"}
                onNavigate={() => navigation.navigate(destination.returnTo, { preview: "account" })}>
                Preview with sample data
              </StoreLink>}
          </div>
        </div>
      </section>
    </StoreFormPage>
  );
}
