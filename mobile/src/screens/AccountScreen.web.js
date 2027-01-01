import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../context/AuthContext";
import { useDeliveryLocation } from "../context/DeliveryLocationContext";
import { fetchMyNotifications, fetchMyOrders, updateUserProfile, uploadUserAvatar } from "../services/userService";
import { getCurrentAddressFromGPS } from "../services/locationService";
import { openPickLocation } from "../navigation/pickLocationNav";
import AccountProfile from "../components/account/AccountProfile.web";
import AccountEditor from "../components/account/AccountEditor.web";
import AccountShell, { AccountError, LoadingAccount } from "../components/account/AccountShell.web";

function Overview({ user, token, refreshProfile }) {
  const [orders, setOrders] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, retry] = React.useReducer(value => value + 1, 0);
  useFocusEffect(useCallback(() => {
    let current = true;
    setLoading(true);
    setError("");
    Promise.allSettled([
      refreshProfile({ force:attempt > 0 }), fetchMyOrders(token), fetchMyNotifications(token),
    ]).then(([profile, history, notes]) => {
      if (!current) return;
      if (history.status === "fulfilled") setOrders(history.value);
      if (notes.status === "fulfilled") setUnread(notes.value.filter(item => !item.isRead).length);
      if (history.status === "rejected") setError("Couldn’t load your recent orders.");
      else if (profile.status === "rejected") setError("Couldn’t refresh your profile.");
      setLoading(false);
    });
    return () => { current = false; };
  }, [token, refreshProfile, attempt]));
  return <AccountProfile {...{ user, orders, unread, error, loading, retry }} />;
}

function Editor({ current, navigation, route, user, token, refreshProfile, updateStoredUser }) {
  const { applyPlace } = useDeliveryLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, retry] = React.useReducer(value => value + 1, 0);
  React.useEffect(() => {
    let currentRequest = true;
    setLoading(true);
    setError("");
    refreshProfile({ force:true }).catch(err => {
      if (currentRequest) setError(err.message || "Couldn’t load your details.");
    }).finally(() => { if (currentRequest) setLoading(false); });
    return () => { currentRequest = false; };
  }, [refreshProfile, attempt]);
  if (loading || error) return (
    <AccountShell {...{ current, user }}>
      {loading ? <LoadingAccount /> : <AccountError message={error} retry={retry} />}
    </AccountShell>
  );
  const save = async patch => {
    const updated = await updateUserProfile(token, patch);
    await updateStoredUser(updated);
    if (patch.defaultAddress) await applyPlace(updated.defaultAddress || patch.defaultAddress);
    return updated;
  };
  const photo = async remove => {
    if (remove) return save({ avatar:"" });
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:["images"], allowsEditing:true, aspect:[1,1], quality:0.65, base64:true,
    });
    if (result.canceled) return null;
    const asset = result.assets?.[0];
    if (!asset?.base64) throw new Error("Couldn’t read that photo. Choose a different image.");
    const updated = await uploadUserAvatar(token, { imageBase64:asset.base64, mimeType:asset.mimeType || "image/jpeg" });
    await updateStoredUser(updated);
    return updated;
  };
  return <AccountEditor {...{ current, navigation, route, user }} onSave={save} onPhoto={photo}
    location={{
      detect:getCurrentAddressFromGPS,
      open:form => openPickLocation(navigation, {
        latitude:form.latitude, longitude:form.longitude, returnTo:"ManageAddress", applyLive:false,
      }),
    }} />;
}

// This screen is mounted only after AppNavigator's authentication guard completes.
export default function AccountScreen({ navigation, route }) {
  const { user, token, refreshProfile, updateStoredUser } = useAuth();
  if (route.name === "Profile") return <Overview {...{ user, token, refreshProfile }} />;
  return <Editor current={route.name} {...{ navigation, route, user, token, refreshProfile, updateStoredUser }} />;
}
