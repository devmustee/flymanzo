import { NextRequest, NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import { MANZO_API } from "@/lib/manzo-data";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const secret =
      process.env.MANZO_TICKET_SECRET ||
      "sk_test_d65b245be66cf46d7fa44bcfc94ee9a1ed9a3b4b_Mr-Bobai";

    const hashedData = CryptoJS.AES.encrypt(JSON.stringify(payload), secret).toString();

    const upstream = await fetch(MANZO_API.issueTicket, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hashedData }),
    });

    const text = await upstream.text();
    if (!upstream.ok) {
      return NextResponse.json(
        { error: text || "Ticket issuance failed after payment confirmation." },
        { status: upstream.status }
      );
    }

    const data = JSON.parse(text);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to issue ticket at this time.",
      },
      { status: 500 }
    );
  }
}
