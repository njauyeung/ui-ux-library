import BellButton from "@/components/kokonutui/bell-button";

export default function Demo() {
  return (
    <>
<div className="flex flex-wrap items-center justify-center gap-4">
        <BellButton />
        <BellButton label="Follow" subscribedLabel="Following" variant="compact" defaultSubscribed />
        <BellButton label="Notifications" variant="icon" />
    </div>
    </>
  );
}
