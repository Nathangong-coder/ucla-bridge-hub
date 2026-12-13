import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Loader2, LogOut } from "lucide-react";
import { ChunkyLink, Eyebrow, PageHeader } from "@/components/Bits";
import { toast } from "@/components/ui/sonner";
import { useOfficer } from "@/hooks/useOfficer";
import { getSetting, setSetting } from "@/lib/archiveApi";
import { ATTENDANCE_SHEET_KEY, sheetEmbedUrl } from "@/lib/sheets";

const input =
  "w-full rounded-lg border-2 border-ink/25 bg-white px-3.5 py-3 font-body text-[1rem] text-ink " +
  "placeholder:text-ink/35 focus:border-blue focus:outline-none";
const solidBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-gold px-5 py-3 " +
  "font-body text-[0.95rem] font-bold text-ink shadow-[3px_4px_0_hsl(var(--ink))] disabled:opacity-60 " +
  "active:translate-x-[2px] active:translate-y-[3px] active:shadow-[1px_1px_0_hsl(var(--ink))]";

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div className="keyline mx-auto max-w-md bg-white p-7 md:p-9">{children}</div>
);

const LoginForm = ({
  signIn,
  signUp,
}: {
  signIn: (e: string, p: string) => Promise<string | null>;
  signUp: (e: string, p: string) => Promise<string | null>;
}) => {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = mode === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (res === "confirm") {
      setMsg({ kind: "info", text: "Check your email for a confirmation link, then come back and sign in." });
    } else if (res) {
      setMsg({ kind: "error", text: res });
    }
  };

  const tab = (m: "in" | "up", text: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => {
        setMode(m);
        setMsg(null);
      }}
      className={`flex-1 rounded-lg py-2 font-body text-sm font-bold ${
        mode === m ? "bg-blue text-cream" : "text-ink/60 hover:text-ink"
      }`}
    >
      {text}
    </button>
  );

  return (
    <Panel>
      <div role="tablist" className="flex gap-1 rounded-xl border-2 border-ink p-1">
        {tab("in", "Sign in")}
        {tab("up", "Create account")}
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="eyebrow mb-1.5 block text-ink/50">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor="password" className="eyebrow mb-1.5 block text-ink/50">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
        </div>
        {msg ? (
          <p role="alert" className={`font-body text-sm font-bold ${msg.kind === "error" ? "text-red" : "text-blue"}`}>
            {msg.text}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className={`${solidBtn} w-full`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {mode === "in" ? "Sign in" : "Create account"}
        </button>
      </form>
      <p className="mt-5 font-body text-sm leading-relaxed text-ink/55">
        Anyone can make an account, but only emails on the officer list can edit the archive.
      </p>
    </Panel>
  );
};

const Attendance = () => {
  const [url, setUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSetting(ATTENDANCE_SHEET_KEY)
      .then((v) => {
        setUrl(v);
        setDraft(v ?? "");
        setEditing(!v);
      })
      .catch((e) => toast.error(`Couldn't load the sheet link: ${(e as Error).message}`))
      .finally(() => setLoading(false));
  }, []);

  const embed = sheetEmbedUrl(url);
  const draftOk = !!sheetEmbedUrl(draft);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draftOk) return;
    setSaving(true);
    try {
      await setSetting(ATTENDANCE_SHEET_KEY, draft.trim());
      setUrl(draft.trim());
      setEditing(false);
    } catch (err) {
      toast.error(`Couldn't save: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="keyline bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Eyebrow className="text-blue">Attendance</Eyebrow>
          <h2 className="mt-2 font-display text-[1.8rem] leading-tight text-ink">The sign-in sheet</h2>
        </div>
        {embed && url ? (
          <ChunkyLink href={url} className="px-5 py-3 text-[0.88rem]">
            Open in Google Sheets <ArrowUpRight className="h-4 w-4" />
          </ChunkyLink>
        ) : null}
      </div>

      {loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-lg bg-cream-deep" />
      ) : (
        <>
          {embed && !editing ? (
            <>
              <iframe
                title="Attendance sheet"
                src={embed}
                className="mt-6 h-[70vh] w-full rounded-lg border-2 border-ink bg-cream"
              />
              <p className="mt-3 font-body text-sm text-ink/55">
                Blank or asking you to sign in? Your browser is blocking Google inside the page
                (common on iPhone) — use "Open in Google Sheets" instead. Who can see the sheet is
                still set by its sharing settings in Google.
              </p>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="mt-4 font-body text-sm font-bold text-blue underline-offset-2 hover:underline"
              >
                Use a different sheet
              </button>
            </>
          ) : (
            <form onSubmit={save} className="mt-6 space-y-3">
              <label htmlFor="sheet" className="eyebrow block text-ink/50">
                Google Sheet link
              </label>
              <input
                id="sheet"
                type="url"
                inputMode="url"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/…"
                className={input}
              />
              {draft && !draftOk ? (
                <p className="font-body text-sm font-bold text-red">That doesn't look like a Google Sheets link.</p>
              ) : null}
              <div className="flex gap-3">
                <button type="submit" disabled={!draftOk || saving} className={solidBtn}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save
                </button>
                {url ? (
                  <button type="button" onClick={() => setEditing(false)} className="px-3 font-body text-sm font-bold text-ink/55 hover:text-ink">
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
};

const Officers = () => {
  const { configured, loading, session, isOfficer, signIn, signUp, signOut } = useOfficer();

  return (
    <>
      <PageHeader
        eyebrow="Officers"
        title="Behind the counter."
        lede="Sign in to edit the archive from your phone and keep track of who came on Friday."
      />
      <section className="min-h-[50vh] border-b-2 border-ink bg-cream py-14 md:py-20">
        <div className="container">
          {!configured ? (
            <Panel>
              <h2 className="font-display text-[1.6rem] text-ink">Login isn't switched on yet.</h2>
              <p className="mt-3 font-body leading-relaxed text-ink/65">
                Officer accounts need the club's database (Lovable Cloud). Once it's enabled, this
                page becomes the sign-in.
              </p>
            </Panel>
          ) : loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-ink/40" aria-label="Loading" />
            </div>
          ) : !session ? (
            <LoginForm signIn={signIn} signUp={signUp} />
          ) : !isOfficer ? (
            <Panel>
              <h2 className="font-display text-[1.6rem] leading-tight text-ink">Not on the officer list.</h2>
              <p className="mt-3 font-body leading-relaxed text-ink/65">
                You're signed in as <strong className="text-ink">{session.user.email}</strong>, but
                that email isn't on the officer list. Ask an officer to add it, then refresh.
              </p>
              <button type="button" onClick={() => void signOut()} className={`${solidBtn} mt-6`}>
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </Panel>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3 font-body text-sm text-ink/60">
                <span>
                  Signed in as <strong className="text-ink">{session.user.email}</strong>
                </span>
                <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 font-bold text-ink/60 hover:text-ink">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>

              <Attendance />

              <section className="keyline bg-blue p-6 text-cream md:p-8">
                <Eyebrow className="text-gold">Archive</Eyebrow>
                <h2 className="mt-2 font-display text-[1.8rem] leading-tight text-gold">
                  Write up Friday from your phone.
                </h2>
                <p className="mt-3 max-w-prose font-body leading-relaxed text-cream/85">
                  While you're signed in, every week on the Archive page is editable right where it
                  sits. Type the summary, paste the Google Doc link, tap "Add photos" for the camera
                  roll. Everything saves on its own and shows up for everyone straight away.
                </p>
                <ChunkyLink to="/archive" className="mt-6">
                  Go to the archive
                </ChunkyLink>
              </section>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Officers;
