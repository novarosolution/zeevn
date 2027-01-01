import React, { useId, useState } from "react";
import AccountShell, { AccountError, AccountHeader, AccountLink, Avatar, Icon } from "./AccountShell.web";
import { ADDRESS_TYPES } from "../address/AddressTypeSelector";
import { addressDraft, addressLines, changeAddress } from "../../utils/accountDisplay";
import { webAddressErrors, webContactErrors } from "../../utils/webDelivery";
import { usePickedPlace } from "../../navigation/pickLocationNav";
import { validMapCoord } from "../../services/locationService";

export function Field({ name, label, value, onChange, error, placeholder, autoComplete, type = "text", inputMode, optional, readOnly }) {
  const id = useId();
  return (
    <div className="zf-field" data-error={!!error}>
      <label htmlFor={id}>{label}{optional && <small> (optional)</small>}</label>
      <div className="zf-input">
        <input {...{ id, name, type, inputMode, autoComplete, placeholder, readOnly }} value={value ?? ""}
          required={!optional && !readOnly} aria-invalid={!!error} aria-describedby={error ? id + "-msg" : undefined}
          onChange={event => onChange?.(name, event.target.value)} />
        {readOnly && <Icon name="lock-closed-outline" size={17} />}
      </div>
      {error && <span className="zf-problem" id={id + "-msg"}>{error}</span>}
    </div>
  );
}

export function focusProblem(form, errors) {
  const first = Array.from(form.elements).find(el => errors[el.name]);
  if (!first) return false;
  first.focus({ preventScroll:true });
  first.scrollIntoView({ block:"center" });
  return true;
}

export function AddressTypes({ value, onChange }) {
  return (
    <div className="zac-types" role="group" aria-label="Address type">
      {ADDRESS_TYPES.map(item => <button type="button" key={item.key}
        aria-pressed={item.key === value} onClick={() => onChange("addressType", item.key)}>
        <Icon name={item.iconName + "-outline"} size={17} />{item.label}
      </button>)}
    </div>
  );
}

export function AddressFields({ form, onChange, errors, preview }) {
  const domestic = /^(india|in)?$/i.test(form.country?.trim() || "");
  const fields = [
    ["houseNumber", "House or flat number", "House, flat or building", "address-line1"],
    ["line1", "Street and area", "Street, area or locality", "address-line2"],
    ["landmark", "Landmark", "Nearby shop or building", "address-line3", true],
    ["city", "City", "Town or city", "address-level2"],
    ["state", "State", "State or region", "address-level1", true],
    ["postalCode", domestic ? "PIN code" : "Postal code", domestic ? "6 digits" : "Postal code", "postal-code"],
    ["country", "Country", "India", "country-name"],
  ];
  return fields.map(([name,label,placeholder,autocomplete,optional]) =>
    <Field key={name} {...{ name, label, placeholder, optional, onChange }} error={errors[name]} value={form[name]}
      inputMode={name === "postalCode" && domestic ? "numeric" : undefined}
      autoComplete={preview ? "off" : "shipping " + autocomplete} />);
}

export default function AccountEditor({ current, navigation, route, user, onSave, onPhoto, location, preview = false }) {
  const address = current === "ManageAddress";
  const [form, setForm] = useState(() => address ? addressDraft(user.defaultAddress) : { name:user.name, phone:user.phone });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const saved = addressLines(user.defaultAddress);
  const hasPin = validMapCoord(form.latitude) && validMapCoord(form.longitude);
  const clear = () => { setError(""); setMessage(""); };
  const change = (key, value) => {
    clear();
    setForm(prev => address ? changeAddress(prev, key, value) : { ...prev, [key]: value });
    setErrors(prev => ({ ...prev, [key]: "", ...(key === "country" ? { postalCode:"" } : {}) }));
  };
  const applyLocation = place => {
    if (!address || preview || !place) return;
    setForm(prev => ({
      ...prev, line1:place.line1 || prev.line1, city:place.city || prev.city,
      state:place.state || prev.state, country:place.country || prev.country,
      postalCode:place.postalCode || prev.postalCode,
      latitude:place.latitude ?? null, longitude:place.longitude ?? null,
    }));
    setErrors({});
    setError("");
    setMessage("Location selected. Check the street and house number before saving.");
  };
  usePickedPlace(route, navigation, applyLocation);
  const run = async (action, work) => {
    if (busy) return;
    clear();
    setBusy(action);
    try { await work(); }
    catch (err) { setError(err.message || "Couldn’t update your details. Please try again."); }
    finally { setBusy(""); }
  };
  const save = event => {
    event.preventDefault();
    const problems = address ? webAddressErrors(form)
      : webContactErrors({ ...form, country:user.defaultAddress?.country }, "name");
    setErrors(problems);
    if (focusProblem(event.currentTarget, problems)) return;
    run("save", async () => {
      const patch = address ? { defaultAddress:addressDraft(form) } : { name:form.name.trim(), phone:form.phone.trim() };
      await onSave(patch);
      setForm(address ? patch.defaultAddress : patch);
      setMessage(preview ? "Saved in this preview until you reload." : address ? "Delivery address saved." : "Profile updated.");
    });
  };
  const photo = remove => run("photo", async () => {
    const result = await onPhoto(remove);
    if (result) setMessage(remove ? "Photo removed." : "Photo updated.");
  });
  return (
    <AccountShell {...{ current, user, preview }}>
      <AccountHeader label="My account" title={address ? "Delivery address" : "Edit profile"} />
      {address && (
        <div className="zac-destination">
          <div className="zf-label"><Icon name="location-outline" size={17} />{saved.length ? "Default address" : "At checkout"}</div>
          <h2>{saved.length ? user.defaultAddress.addressType || "Home" : "Add your address"}</h2>
          <address>{saved.length ? saved.map((line,i) => <div key={i}>{line}</div>) : "Save your delivery details for your next order."}</address>
        </div>
      )}
      <form className="zac-card zac-editor" onSubmit={save} noValidate autoComplete={preview ? "off" : "on"}>
        <fieldset disabled={!!busy}>
          {address ? <>
            <div className="zac-row">
              <h2>{saved.length ? "Edit address" : "Address details"}</h2>
              {location && <div className="zac-locate">
                <button type="button" onClick={() => run("location", async () => applyLocation(await location.detect()))}>
                  <Icon name="locate-outline" />{busy === "location" ? "Locating…" : "Use my location"}
                </button>
                <button type="button" onClick={() => location.open(form)}><Icon name="map-outline" />Pick on map</button>
              </div>}
            </div>
            <AddressTypes value={form.addressType} onChange={change} />
            {hasPin && <div className="zac-info"><Icon name="pin-outline" />Map pin selected</div>}
            <div className="zac-fields">
              <AddressFields form={form} onChange={change} errors={errors} preview={preview} />
            </div>
          </> : <>
            <div className="zac-photo-edit">
              <Avatar user={user} />
              <div><h2>{user.name}</h2>
                {onPhoto ? <>
                  <button type="button" onClick={() => photo(false)}>{busy === "photo" ? "Updating…" : "Change photo"}</button>
                  {user.avatar && <button type="button" onClick={() => photo(true)}>Remove photo</button>}
                </> : <small>Sample profile</small>}
              </div>
            </div>
            <div className="zac-fields">
              <Field name="name" label="Full name" autoComplete={preview ? "off" : "name"} value={form.name}
                placeholder="Your name" error={errors.name} onChange={change} />
              <Field name="phone" label="Mobile number" type="tel" value={form.phone} autoComplete={preview ? "off" : "tel"}
                placeholder="10-digit number" error={errors.phone} onChange={change} />
              <Field name="email" label="Email address" value={user.email} readOnly />
            </div>
          </>}
          <AccountError message={error} />
          {message && <div className="zac-success" role="status"><Icon name="checkmark-circle-outline" />{message}</div>}
          <div className="zac-save">
            <AccountLink to="Profile"><Icon name="arrow-back" size={16} />Back to profile</AccountLink>
            <button type="submit" className="zf-submit">{busy === "save" ? "Saving…" : address ? "Save address" : "Save changes"}</button>
          </div>
        </fieldset>
      </form>
    </AccountShell>
  );
}
