"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { useRef, useState, useTransition } from "react";
import Icon from "@/components/Icon";
import UpdateUser from "@/components/rightMenue/UpdateUser";
import { useTheme } from "@/components/ThemeProvider";
import { LANGUAGES, makeT } from "@/lib/i18n";
import { deleteAccount, submitReport, unblockUser, updateSettings } from "@/lib/settingsActions";

const card = "bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5";
const heading = "text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 px-3";
const rowBase = "flex items-center gap-3 p-3 rounded-xl text-start w-full transition-colors";

/* ── Small building blocks ── */

function RowIcon({ name, danger }) {
  return (
    <span
      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
        danger ? "bg-red-50 text-red-600 dark:bg-red-900/30" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
      }`}
    >
      <Icon name={name} size={18} />
    </span>
  );
}

function RowText({ label, desc, danger, id }) {
  return (
    <span className="flex-1 min-w-0" id={id}>
      <span className={`block text-sm font-semibold ${danger ? "text-red-600" : "text-gray-900 dark:text-white"}`}>{label}</span>
      {desc && <span className="block text-xs text-gray-500 dark:text-gray-400">{desc}</span>}
    </span>
  );
}

const Chevron = ({ open }) => (
  <Icon
    name="chevronRight"
    size={16}
    className={`text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-90" : "rtl:rotate-180"}`}
  />
);

// A row that goes somewhere (another page) or opens something (onClick).
function NavRow({ icon, label, desc, href, onClick, danger, expanded }) {
  const cls = `${rowBase} group ${danger ? "hover:bg-red-50 dark:hover:bg-red-900/20" : "hover:bg-gray-50 dark:hover:bg-gray-700"}`;
  const inner = (
    <>
      <RowIcon name={icon} danger={danger} />
      <RowText label={label} desc={desc} danger={danger} />
      <Chevron open={expanded} />
    </>
  );
  return href ? (
    <Link href={href} className={cls}>{inner}</Link>
  ) : (
    <button type="button" onClick={onClick} aria-expanded={expanded} className={cls}>{inner}</button>
  );
}

function SwitchRow({ id, icon, label, desc, checked, onChange }) {
  return (
    <div className={rowBase}>
      {icon && <RowIcon name={icon} />}
      <RowText id={`lbl-${id}`} label={label} desc={desc} />
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`lbl-${id}`}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full relative transition-colors flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          checked ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
        }`}
      >
        <span
          className={`absolute top-0.5 start-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? "translate-x-5 rtl:-translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

// Two or three options side by side (Light / Dark, English / العربية …).
function ChoiceRow({ id, icon, label, desc, value, options, onChange }) {
  return (
    <div className={`${rowBase} flex-wrap`}>
      <RowIcon name={icon} />
      <RowText id={`lbl-${id}`} label={label} desc={desc} />
      <div role="radiogroup" aria-labelledby={`lbl-${id}`} className="flex p-1 rounded-xl bg-gray-100 dark:bg-gray-700">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              lang={o.lang}
              className={`flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-300"
              }`}
            >
              {o.icon && <Icon name={o.icon} size={16} />}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Page ── */

export default function SettingsClient({ user, initialSettings, blockedUsers: initialBlocked }) {
  const router = useRouter();
  const { signOut } = useClerk();
  const { theme, setTheme, fontSize, setFontSize } = useTheme();

  const [settings, setSettings] = useState(initialSettings);
  const [status, setStatus] = useState(null); // null | "saving" | "saved" | "error"
  const statusTimer = useRef(null);
  const [, startTransition] = useTransition();
  const t = makeT(settings.language);

  const [open, setOpen] = useState(null); // which expandable row is open
  const [blocked, setBlocked] = useState(initialBlocked);
  const [reportText, setReportText] = useState("");
  const [reportState, setReportState] = useState({ sending: false, error: "", done: false });
  const [deleteText, setDeleteText] = useState("");
  const [deleteState, setDeleteState] = useState({ busy: false, error: "" });

  const flash = (s) => {
    setStatus(s);
    clearTimeout(statusTimer.current);
    if (s !== "saving") statusTimer.current = setTimeout(() => setStatus(null), 2000);
  };

  // Save one setting: update the screen at once, roll back if the server refuses.
  const save = async (key, value) => {
    const previous = settings[key];
    setSettings((s) => ({ ...s, [key]: value }));
    flash("saving");
    try {
      await updateSettings({ [key]: value });
      flash("saved");
      if (key === "language") startTransition(() => router.refresh());
    } catch {
      setSettings((s) => ({ ...s, [key]: previous }));
      flash("error");
    }
  };

  const toggleOpen = (name) => setOpen((o) => (o === name ? null : name));

  const unblock = async (id) => {
    const before = blocked;
    setBlocked((list) => list.filter((u) => u.id !== id));
    try {
      await unblockUser(id);
      flash("saved");
    } catch {
      setBlocked(before);
      flash("error");
    }
  };

  const sendReport = async (e) => {
    e.preventDefault();
    setReportState({ sending: true, error: "", done: false });
    try {
      await submitReport(reportText, "/settings");
      setReportText("");
      setReportState({ sending: false, error: "", done: true });
    } catch (err) {
      setReportState({ sending: false, error: err?.message || t("saveFailed"), done: false });
    }
  };

  const removeAccount = async (e) => {
    e.preventDefault();
    setDeleteState({ busy: true, error: "" });
    try {
      await deleteAccount(deleteText);
      await signOut({ redirectUrl: "/sign-in" });
    } catch (err) {
      setDeleteState({ busy: false, error: err?.message || t("saveFailed") });
    }
  };

  const name = (u) => (u.name && u.surname ? `${u.name} ${u.surname}` : u.name || u.username);

  return (
    <div className="flex flex-col gap-5 pb-10">
      {/* Header + save status */}
      <div className="flex items-end justify-between gap-4 px-1">
        <div>
          <h1 className="font-bold text-gray-900 dark:text-white text-2xl">{t("settings")}</h1>
          <p className="text-sm text-gray-500 mt-1">{t("settingsSub")}</p>
        </div>
        <p
          role="status"
          aria-live="polite"
          className={`text-sm font-medium ${status === "error" ? "text-red-600" : "text-gray-500"}`}
        >
          {status === "saving" ? t("saving") : status === "saved" ? t("saved") : status === "error" ? t("saveFailed") : ""}
        </p>
      </div>

      {/* Appearance */}
      <section className={card}>
        <h2 className={heading}>{t("appearance")}</h2>
        <div className="flex flex-col gap-1">
          <ChoiceRow
            id="theme"
            icon={theme === "dark" ? "moon" : "sun"}
            label={t("theme")}
            desc={t("themeSub")}
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: t("light"), icon: "sun" },
              { value: "dark", label: t("dark"), icon: "moon" },
            ]}
          />
          <ChoiceRow
            id="language"
            icon="globe"
            label={t("language")}
            desc={t("languageSub")}
            value={settings.language}
            onChange={(v) => save("language", v)}
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.label, lang: l.code }))}
          />
          <ChoiceRow
            id="font"
            icon="type"
            label={t("fontSize")}
            desc={t("fontSizeSub")}
            value={fontSize}
            onChange={setFontSize}
            options={[
              { value: "small", label: t("small") },
              { value: "medium", label: t("medium") },
              { value: "large", label: t("large") },
            ]}
          />
        </div>
      </section>

      {/* Quick settings (privacy switches, enforced across the app) */}
      <section className={card}>
        <h2 className={heading}>{t("quick")}</h2>
        <div className="flex flex-col gap-1">
          <SwitchRow id="online" label={t("onlineStatus")} desc={t("onlineStatusSub")}
            checked={settings.showOnlineStatus} onChange={(v) => save("showOnlineStatus", v)} />
          <SwitchRow id="requests" label={t("friendRequests")} desc={t("friendRequestsSub")}
            checked={settings.allowFriendRequests} onChange={(v) => save("allowFriendRequests", v)} />
          <SwitchRow id="search" label={t("showInSearch")} desc={t("showInSearchSub")}
            checked={settings.showInSearch} onChange={(v) => save("showInSearch", v)} />
          <SwitchRow id="receipts" label={t("readReceipts")} desc={t("readReceiptsSub")}
            checked={settings.readReceipts} onChange={(v) => save("readReceipts", v)} />
        </div>
      </section>

      {/* Account */}
      <section className={card}>
        <h2 className={heading}>{t("account")}</h2>
        <div className="flex flex-col gap-1">
          <UpdateUser
            user={user}
            renderTrigger={(openEditor) => (
              <NavRow icon="edit" label={t("personalInfo")} desc={t("personalInfoSub")} onClick={openEditor} />
            )}
          />
          <NavRow icon="key" label={t("usernamePassword")} desc={t("usernamePasswordSub")} href="/settings/account" />
          <SwitchRow id="email" icon="mail" label={t("emailNotifications")} desc={t("emailNotificationsSub")}
            checked={settings.emailNotifications} onChange={(v) => save("emailNotifications", v)} />
        </div>
      </section>

      {/* Privacy */}
      <section className={card}>
        <h2 className={heading}>{t("privacy")}</h2>
        <div className="flex flex-col gap-1">
          <ChoiceRow
            id="profileVis"
            icon="eye"
            label={t("profileVisibility")}
            desc={t("profileVisibilitySub")}
            value={settings.profileVisibility}
            onChange={(v) => save("profileVisibility", v)}
            options={[
              { value: "public", label: t("everyone") },
              { value: "followers", label: t("followersOnly") },
            ]}
          />
          <ChoiceRow
            id="storyVis"
            icon="stories"
            label={t("storyPrivacy")}
            desc={t("storyPrivacySub")}
            value={settings.storyVisibility}
            onChange={(v) => save("storyVisibility", v)}
            options={[
              { value: "followers", label: t("followers") },
              { value: "private", label: t("onlyMe") },
            ]}
          />
          <NavRow
            icon="ban"
            label={t("blockedUsers")}
            desc={`${t("blockedUsersSub")} · ${blocked.length}`}
            onClick={() => toggleOpen("blocked")}
            expanded={open === "blocked"}
          />
          {open === "blocked" && (
            <div className="ms-12 me-3 mb-2">
              {blocked.length === 0 ? (
                <p className="text-sm text-gray-500 py-2">{t("noBlocked")}</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {blocked.map((u) => (
                    <li key={u.id} className="flex items-center gap-3">
                      <Image src={u.avatar || "/noAvatar.png"} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover" />
                      <Link href={`/profile/${u.username}`} className="flex-1 min-w-0 truncate text-sm font-medium text-gray-900 dark:text-white hover:text-blue-600">
                        {name(u)}
                      </Link>
                      <button
                        type="button"
                        onClick={() => unblock(u.id)}
                        className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        {t("unblock")}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Notifications (saved preferences; no sending service yet) */}
      <section className={card}>
        <h2 className={heading}>{t("notifications")}</h2>
        <p className="text-xs text-gray-500 px-3 -mt-1 mb-2">{t("notificationsNote")}</p>
        <div className="flex flex-col gap-1">
          <SwitchRow id="push" icon="phone" label={t("push")} desc={t("pushSub")}
            checked={settings.pushNotifications} onChange={(v) => save("pushNotifications", v)} />
          <SwitchRow id="digest" icon="mail" label={t("emailDigest")} desc={t("emailDigestSub")}
            checked={settings.emailDigest} onChange={(v) => save("emailDigest", v)} />
          <SwitchRow id="sms" icon="message" label={t("sms")} desc={t("smsSub")}
            checked={settings.smsAlerts} onChange={(v) => save("smsAlerts", v)} />
        </div>
      </section>

      {/* Security (handled by Clerk on /settings/account) */}
      <section className={card}>
        <h2 className={heading}>{t("security")}</h2>
        <div className="flex flex-col gap-1">
          <NavRow icon="shieldCheck" label={t("twoFactor")} desc={t("twoFactorSub")} href="/settings/account/security" />
          <NavRow icon="mapPin" label={t("loginActivity")} desc={t("loginActivitySub")} href="/settings/account/security" />
          <NavRow icon="link" label={t("connectedApps")} desc={t("connectedAppsSub")} href="/settings/account" />
        </div>
      </section>

      {/* Support */}
      <section className={card}>
        <h2 className={heading}>{t("support")}</h2>
        <div className="flex flex-col gap-1">
          <NavRow icon="help" label={t("helpCenter")} desc={t("helpCenterSub")} href="/help" />

          <NavRow icon="alert" label={t("report")} desc={t("reportSub")}
            onClick={() => { toggleOpen("report"); setReportState({ sending: false, error: "", done: false }); }}
            expanded={open === "report"} />
          {open === "report" && (
            <form onSubmit={sendReport} className="ms-12 me-3 mb-2 flex flex-col gap-2">
              {reportState.done ? (
                <p role="status" className="text-sm text-green-700 dark:text-green-400 py-2">{t("reportThanks")}</p>
              ) : (
                <>
                  <label htmlFor="report-text" className="sr-only">{t("report")}</label>
                  <textarea
                    id="report-text"
                    value={reportText}
                    onChange={(e) => setReportText(e.target.value)}
                    placeholder={t("reportPlaceholder")}
                    rows={4}
                    maxLength={2000}
                    className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white outline-none focus:border-blue-500 resize-y"
                  />
                  {reportText.trim().length > 0 && reportText.trim().length < 10 && (
                    <p className="text-sm text-gray-500" aria-live="polite">
                      {t("reportMin").replace("{n}", String(reportText.trim().length))}
                    </p>
                  )}
                  {reportState.error && <p role="alert" className="text-sm text-red-600">{reportState.error}</p>}
                  <div className="flex gap-2">
                    <button type="submit" disabled={reportState.sending || reportText.trim().length < 10}
                      className="h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold">
                      {reportState.sending ? t("saving") : t("send")}
                    </button>
                    <button type="button" onClick={() => setOpen(null)}
                      className="h-10 px-4 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                      {t("cancel")}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}

          <NavRow icon="trash" label={t("deleteAccount")} desc={t("deleteAccountSub")} danger
            onClick={() => { toggleOpen("delete"); setDeleteText(""); setDeleteState({ busy: false, error: "" }); }}
            expanded={open === "delete"} />
          {open === "delete" && (
            <form onSubmit={removeAccount} className="ms-12 me-3 mb-2 flex flex-col gap-2 p-4 rounded-xl border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-900">
              <p className="text-sm text-red-800 dark:text-red-200">{t("deleteWarn")}</p>
              <label htmlFor="delete-confirm" className="text-sm font-medium text-gray-900 dark:text-white">{t("deleteType")}</label>
              <input
                id="delete-confirm"
                value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                autoComplete="off"
                dir="ltr"
                className="h-10 px-3 rounded-lg border border-red-300 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white outline-none focus:border-red-500"
              />
              {deleteState.error && <p className="text-sm text-red-700">{deleteState.error}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={deleteText !== "DELETE" || deleteState.busy}
                  className="h-10 px-4 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold">
                  {deleteState.busy ? t("deleting") : t("deleteConfirm")}
                </button>
                <button type="button" onClick={() => setOpen(null)}
                  className="h-10 px-4 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-700">
                  {t("cancel")}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
