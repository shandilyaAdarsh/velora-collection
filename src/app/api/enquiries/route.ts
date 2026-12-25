import { NextRequest, NextResponse } from "next/server";
import { createEnquiryRecord } from "@/lib/db";
import { enquirySchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your enquiry details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const enquiry = createEnquiryRecord(parsed.data);
  return NextResponse.json({ enquiry }, { status: 201 });
}
