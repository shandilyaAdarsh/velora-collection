import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export const metadata = {
  title: "Contact",
  description: "Contact the Velora Collection concierge desk.",
};

export default function ContactPage() {
  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1280px] px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze mb-4">
              Contact
            </p>
            <DisplayHeading
              as="h1"
              className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist"
            >
              Speak with the atlas desk.
            </DisplayHeading>
          </div>
          <div className="space-y-5 text-sm text-charcoal/78 border-t border-charcoal/12 pt-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">Concierge (Demo)</p>
              <p className="mt-1">concierge@veloracollection.demo</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">Press & Architecture</p>
              <p className="mt-1">editorial@veloracollection.demo</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">Notice</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/65">
                Velora Collection is a fictional concept showcase and operates no
                physical hotel addresses.
              </p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm defaultType="general" />
        </div>
      </div>
    </div>
  );
}
