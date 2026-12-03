import { useState } from "react";
import { toast } from "sonner";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { getAuthUser } from "@/hooks/use-auth";
import { resizeImageFile } from "@/lib/image-resize";

type Account = { id: string; name: string; handle: string | null; avatar_url: string | null };

export function JungleCreatorAccountFields({ account, onChanged }: { account: Account; onChanged: () => Promise<void> }) {
  const [name, setName] = useState(account.name);
  const [handle, setHandle] = useState(account.handle ?? "");
  const [avatar, setAvatar] = useState(account.avatar_url ?? "");
  const [busy, setBusy] = useState(false);
  const inputId = `jungle-account-avatar-${account.id}`;

  async function upload(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(true);
    try {
      const { data } = await getAuthUser();
      if (!data.user) throw new Error("Sign in required");
      const path = `${data.user.id}/campaign-creator/${account.id}/${crypto.randomUUID()}.jpg`;
      const image = await resizeImageFile(file, 512, 0.85);
      const { error } = await supabase.storage.from("avatars").upload(path, image, { contentType: "image/jpeg" });
      if (error) throw error;
      const { data: url } = supabase.storage.from("avatars").getPublicUrl(path);
      const { error: saveError } = await supabase.from("campaign_report_creators").update({ avatar_url: url.publicUrl }).eq("id", account.id);
      if (saveError) throw saveError;
      setAvatar(url.publicUrl);
      await onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload image");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    const { error } = await supabase.from("campaign_report_creators").update({ name: name.trim() || "Creator", handle: handle.trim() || null, avatar_url: avatar.trim() || null }).eq("id", account.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account saved");
    await onChanged();
  }

  return <div className="flex flex-wrap items-center gap-3" aria-label={`${account.name} account details`}>
    <input id={inputId} type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; void upload(file); }} />
    <Button size="icon" variant="ghost" className="group relative size-10 shrink-0 overflow-hidden rounded" disabled={busy} title="Replace channel image" aria-label={`Replace ${account.name} image`} onClick={() => document.getElementById(inputId)?.click()}>
      {avatar && <img src={avatar} alt="" className="size-full object-cover" />}
      <span className={`absolute inset-0 flex items-center justify-center bg-background/80 ${avatar ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" : ""}`}><ImagePlus className="size-4" /></span>
    </Button>
    <div className="grid min-w-0 flex-1 gap-2 md:grid-cols-3">
      <Input aria-label={`${account.name} name`} value={name} onChange={(event) => setName(event.target.value)} />
      <Input aria-label={`${account.name} handle`} value={handle} onChange={(event) => setHandle(event.target.value)} />
      <Input aria-label={`${account.name} avatar URL`} value={avatar} onChange={(event) => setAvatar(event.target.value)} />
    </div>
    <Button size="sm" disabled={busy} onClick={save}>Save</Button>
  </div>;
}