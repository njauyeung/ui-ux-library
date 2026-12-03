import GradientButton from "@/components/kokonutui/gradient-button";

export default function Demo() {
  return (
    <>
<div className="flex flex-col gap-2">
        <GradientButton label="Gradient Button" />
        <GradientButton label="Gradient Button" variant="orange" />
        <GradientButton variant="purple">Gradient Button</GradientButton>
    </div>
    </>
  );
}
