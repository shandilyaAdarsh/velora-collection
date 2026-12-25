import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export const metadata = {
  title: "Private Enquiries",
  description: "Arrange private sanctuary buyouts, bespoke journeys, wellness immersions, and press requests.",
};

export default function EnquirePage() {
  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1280px] px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14">
        <div className="lg:col-span-5 space-y-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze">
            Private Desk
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-mist leading-[1.04]"
          >
            Tailored expeditions, composed quietly.
          </DisplayHeading>
          <p className="text-sm text-charcoal/75 leading-relaxed">
            Share preferred timing, guest count, or creative vision for a bespoke
            concept retreat. Every submission persists directly to our database
            and surfaces inside the admin console.
          </p>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm defaultType="bespoke" />
        </div>
      </div>
    </div>
  );
}
