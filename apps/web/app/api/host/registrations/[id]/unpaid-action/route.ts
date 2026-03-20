import { NextRequest, NextResponse } from "next/server";
import { serverApiFetch } from "../../../../../../lib/server-api";

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  const { id } = await context.params;
  const body = await request.text();
  const response = await serverApiFetch(`/registrations/${id}/unpaid-action`, {
    method: "POST",
    body
  });

  const text = await response.text();

  return new NextResponse(text, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json"
    }
  });
}
